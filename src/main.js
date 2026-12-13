import "./style.css";
import { createScene } from "./scene.js";
import { featured, fallbackRepos, GITHUB_USER } from "./projects.js";

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const scene = createScene(document.getElementById("scene"), { reducedMotion });

// Scroll drives the 3D scene from "core" to "constellation".
function onScroll() {
  const hero = window.innerHeight;
  scene?.setProgress(window.scrollY / hero);
  document.documentElement.classList.toggle("scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Reveal-on-scroll.
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.15 },
);
const watch = (root = document) =>
  root.querySelectorAll(".reveal:not(.in)").forEach((el) => observer.observe(el));

document.getElementById("year").textContent = String(new Date().getFullYear());

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

const prettify = (name) =>
  name
    .replace(/[-_]+/g, " ")
    .replace(/\b3d\b/gi, "3D")
    .replace(/\b\w/g, (c) => c.toUpperCase());

function renderFeatured(repos) {
  const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
  const host = document.getElementById("featured");
  host.replaceChildren();
  featured.forEach((item, index) => {
    const repo = byName.get(item.repo.toLowerCase());
    const url = repo?.html_url ?? `https://github.com/${GITHUB_USER}/${item.repo}`;
    const card = el("article", { class: "card reveal" }, [
      el("div", { class: "card-index mono", text: String(index + 1).padStart(2, "0") }),
      el("div", { class: "card-body" }, [
        el("p", { class: "card-kind mono", text: item.kind }),
        el("h3", { text: item.title }),
        el("p", { class: "card-text", text: item.summary }),
        el(
          "ul",
          { class: "tags" },
          item.tags.map((tag) => el("li", { class: "mono", text: tag })),
        ),
      ]),
      el("div", { class: "card-links" }, [
        el("a", { href: url, target: "_blank", rel: "noopener", class: "link", text: "Source ↗" }),
        repo?.homepage
          ? el("a", { href: repo.homepage, target: "_blank", rel: "noopener", class: "link", text: "Live ↗" })
          : null,
      ]),
    ]);
    card.style.setProperty("--hue", item.hue);
    host.append(card);
  });
}

function renderMore(repos) {
  const picked = new Set(featured.map((f) => f.repo.toLowerCase()));
  const rest = repos
    .filter((r) => !r.fork && !picked.has(r.name.toLowerCase()) && r.name.toLowerCase() !== `${GITHUB_USER}.github.io`)
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
  const host = document.getElementById("more");
  host.replaceChildren(
    ...rest.map((repo) =>
      el("li", { class: "reveal" }, [
        el("a", { href: repo.html_url, target: "_blank", rel: "noopener" }, [
          el("span", { class: "more-name", text: prettify(repo.name) }),
          el("span", { class: "more-desc", text: repo.description || "" }),
          el("span", { class: "more-lang mono", text: repo.language || "" }),
          el("span", { class: "more-arrow", text: "↗" }),
        ]),
      ]),
    ),
  );
}

async function loadRepos() {
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } catch {
    // Rate-limited or offline: fall back to the snapshot bundled at build time.
    return fallbackRepos;
  }
}

// Cards glow where the pointer is.
document.getElementById("featured").addEventListener("pointermove", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - box.left}px`);
  card.style.setProperty("--my", `${event.clientY - box.top}px`);
});

renderFeatured(fallbackRepos);
renderMore(fallbackRepos);
watch();

loadRepos().then((repos) => {
  const visible = repos.filter(
    (r) =>
      !r.fork &&
      !r.private &&
      r.name.toLowerCase() !== `${GITHUB_USER}.github.io`,
  );
  document.getElementById("repo-count").textContent = String(visible.length);
  renderFeatured(visible);
  renderMore(visible);
  watch();
  document.querySelectorAll("#featured .reveal, #more .reveal").forEach((node) => {
    const box = node.getBoundingClientRect();
    if (box.top < window.innerHeight) node.classList.add("in");
  });
});
