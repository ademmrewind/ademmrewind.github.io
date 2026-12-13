import * as THREE from "three";

/*
 * "Signal core": a field of particles that breathes as a noisy sphere at the
 * top of the page and, as you scroll, unravels into a wide network
 * constellation. Orbiting rings stand in for traffic around the core.
 */

const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uProgress;
uniform float uPixelRatio;
uniform vec2 uPointer;
attribute vec3 aScatter;
attribute float aSeed;
varying float vGlow;
varying float vMix;
${noise}
void main(){
  vec3 sphere = position;
  float n = snoise(sphere * 1.35 + vec3(uTime * 0.18));
  sphere += normalize(sphere) * n * 0.32;

  float t = smoothstep(0.0, 1.0, uProgress);
  vec3 scatter = aScatter + vec3(
    snoise(aScatter * 0.25 + uTime * 0.05),
    snoise(aScatter * 0.25 + 11.0 + uTime * 0.05),
    0.0) * 0.6;
  vec3 p = mix(sphere, scatter, t);

  // Gentle pull towards the pointer while the core is formed.
  p.xy += uPointer * 0.35 * (1.0 - t) * (0.4 + 0.6 * aSeed);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = mix(2.2, 3.4, aSeed) + n * 1.2;
  gl_PointSize = size * uPixelRatio * (9.0 / -mv.z);
  vGlow = 0.55 + 0.45 * n;
  vMix = aSeed;
}`;

const fragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vGlow;
varying float vMix;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 c = mix(uColorA, uColorB, vMix);
  gl_FragColor = vec4(c * (0.6 + vGlow), a * 0.9);
}`;

export function createScene(canvas, { reducedMotion }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    canvas.remove();
    document.documentElement.classList.add("no-webgl");
    return null;
  }

  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixelRatio);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060a, 0.045);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const root = new THREE.Group();
  scene.add(root);

  // Particle core.
  const count = window.innerWidth < 700 ? 9000 : 18000;
  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    // Fibonacci sphere for an even distribution.
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = i * 2.399963229728653;
    const radius = 2.1;
    positions.set(
      [Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius],
      i * 3,
    );
    // Constellation: a wide, shallow disc of clusters.
    const cluster = Math.floor(Math.random() * 14);
    const ca = (cluster / 14) * Math.PI * 2 + cluster;
    const cr = 3 + (cluster % 5) * 1.6;
    const spread = 0.9 + Math.random() * 0.8;
    scatter.set(
      [
        Math.cos(ca) * cr + (Math.random() - 0.5) * spread * 2,
        Math.sin(ca) * cr * 0.55 + (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 6 - 2,
      ],
      i * 3,
    );
    seeds[i] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uPointer: { value: new THREE.Vector2() },
    uColorA: { value: new THREE.Color("#5ef2d6") },
    uColorB: { value: new THREE.Color("#8b5cff") },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  root.add(points);

  // Orbit rings: dashed traffic lanes around the core.
  const rings = [];
  const ringSpecs = [
    { r: 3.0, tilt: [1.2, 0.2], color: 0x5ef2d6, speed: 0.12 },
    { r: 3.5, tilt: [0.4, 1.0], color: 0x8b5cff, speed: -0.08 },
    { r: 4.1, tilt: [1.7, -0.6], color: 0x9fb4ff, speed: 0.05 },
  ];
  for (const spec of ringSpecs) {
    const curve = new THREE.EllipseCurve(0, 0, spec.r, spec.r);
    const pts = curve.getPoints(220).map((p) => new THREE.Vector3(p.x, p.y, 0));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineDashedMaterial({
      color: spec.color,
      dashSize: 0.12,
      gapSize: 0.22,
      transparent: true,
      opacity: 0.35,
    });
    const line = new THREE.Line(g, m);
    line.computeLineDistances();
    line.rotation.set(spec.tilt[0], spec.tilt[1], 0);
    // A bright "packet" riding each ring.
    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: spec.color }),
    );
    line.add(packet);
    root.add(line);
    rings.push({ line, packet, spec, material: m });
  }

  // Background dust.
  const dustCount = 1400;
  const dust = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dust.set(
      [
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 26,
        -Math.random() * 30 - 2,
      ],
      i * 3,
    );
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0x6f7a99,
      size: 0.035,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    }),
  );
  scene.add(dustPoints);

  // State driven from the page.
  const pointer = new THREE.Vector2();
  const pointerTarget = new THREE.Vector2();
  let progress = 0;
  let progressTarget = 0;

  let coreOffset = 0;
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull the camera back on narrow screens so the core fits.
    camera.position.z = w < 700 ? 12 : 9;
    camera.updateProjectionMatrix();
    // On wide screens the core sits to the right of the headline.
    coreOffset = Math.min(3, Math.max(0, (camera.aspect - 0.9) * 2.4));
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (event) => {
    pointerTarget.set(
      (event.clientX / window.innerWidth) * 2 - 1,
      -(event.clientY / window.innerHeight) * 2 + 1,
    );
  });

  const clock = new THREE.Clock();
  let running = true;
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) {
      clock.getDelta();
      requestAnimationFrame(frame);
    }
  });

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const speed = reducedMotion ? 0.15 : 1;
    uniforms.uTime.value += dt * speed;
    const time = uniforms.uTime.value;

    pointer.lerp(pointerTarget, 0.05);
    progress += (progressTarget - progress) * 0.06;
    uniforms.uPointer.value.copy(pointer);
    uniforms.uProgress.value = progress;

    root.rotation.y = time * 0.08 + pointer.x * 0.25;
    root.rotation.x = pointer.y * 0.15;
    // Slide back to centre as the core unravels into the constellation.
    root.position.x = coreOffset * (1 - progress);

    // Camera drifts down and in as the visitor scrolls.
    camera.position.y = -progress * 1.2;
    camera.lookAt(0, -progress * 0.6, 0);

    for (const ring of rings) {
      const a = time * ring.spec.speed * 6;
      ring.packet.position.set(
        Math.cos(a) * ring.spec.r,
        Math.sin(a) * ring.spec.r,
        0,
      );
      ring.line.rotation.z += dt * ring.spec.speed * speed;
      ring.material.opacity = 0.35 * (1 - progress * 0.8);
    }
    dustPoints.rotation.y = time * 0.01;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    /** 0 = hero, 1 = scrolled past the intro. */
    setProgress(value) {
      progressTarget = Math.max(0, Math.min(1, value));
    },
  };
}
