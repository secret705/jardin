import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Les chemins relatifs permettent au site de fonctionner quel que soit
  // le nom du dépôt GitHub Pages.
  base: "./",
  plugins: [react()],
});
