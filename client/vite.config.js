import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "charts-vendor",
              test: /node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)/,
              priority: 20,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/]framer-motion/,
              priority: 15,
            },
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|react-router-dom|axios)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/tests/setup.js",
  },
});
