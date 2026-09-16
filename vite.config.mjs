import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import {createService} from "./server/service.js";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react(), {name:"demo-api", configureServer(server){ const handler=createService({...process.env,...loadEnv(server.config.mode,process.cwd(), "")}); server.middlewares.use("/api/service",handler); }}],
});
