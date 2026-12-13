import { createHonoServer } from "react-router-hono-server/bun";
import { checkDb } from "./db.server";

export default await createHonoServer({
  configure(app) {
    app.get("/api/health", async (c) => {
      const runtime =
        typeof Bun !== "undefined" ? `bun ${Bun.version}` : process.version;

      return c.json({
        ok: true,
        service: "react-router-bun-tauri",
        runtime,
        db: await checkDb(),
      });
    });
  },
});
