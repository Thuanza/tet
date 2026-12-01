import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" giúp site chạy đúng ở https://<user>.github.io/<ten-repo>/
export default defineConfig({ plugins: [react()], base: "./" });
