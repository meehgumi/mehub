import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
// base './' : l'artefact sert ses fichiers par chemin relatif.
export default defineConfig({ base: "./", plugins: [vue()], test: { environment: "node" } });
