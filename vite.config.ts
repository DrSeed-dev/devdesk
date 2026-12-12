import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // A simulated browser, so tests can click and type without opening Chrome.
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // By default tests treat CSS files as empty. One test reads the theme
    // stylesheet as plain text to check its colours, so allow that.
    css: { include: [/\.css\?raw$/] },
  },
});
