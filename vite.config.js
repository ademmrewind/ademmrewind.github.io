import { defineConfig } from "vite";

// Served from the root of https://ademmrewind.github.io, so base stays "/".
export default defineConfig({
  base: "/",
  build: {
    // three.js is most of the bundle; one chunk is fine for a single page.
    chunkSizeWarningLimit: 700,
  },
});
