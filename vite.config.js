import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { host: "0.0.0.0" },
  build: {
    outDir: "dist",
    // The NexusEngine browser entrypoint uses top-level await to load
    // generated campaign manifests before mounting the configured scene runtime.
    target: "esnext"
  }
});
