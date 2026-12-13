import { reactRouter } from "@react-router/dev/vite";
import { reactRouterHonoServer } from "react-router-hono-server/dev";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouterHonoServer({ runtime: "bun" }), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    // 0.0.0.0 нужен Android-эмулятору (10.0.2.2) и устройствам в LAN.
    host: true,
    port: 3000,
    strictPort: true,
  },
});
