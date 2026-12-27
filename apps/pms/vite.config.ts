import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import config from "../../villa.config.json" with { type: "json" };

// Each build gets an id, baked into the app and written to /version.json, so an open PMS can tell when a newer
// version is live and offer to reload (src/lib/update.ts).
const build = process.env.WORKERS_CI_COMMIT_SHA?.slice(0, 12) || Date.now().toString(36);

// Files that carry your business name or database address, written from villa.config.json.
const fromConfig = (): Plugin => ({
  name: "from-config",
  transformIndexHtml: (html) => html.replaceAll("%BRAND%", config.shortName.replace(/[<>&"]/g, "")),
  generateBundle() {
    const emit = (fileName: string, source: string) => this.emitFile({ type: "asset", fileName, source });
    emit("version.json", JSON.stringify({ build }));
    emit("manifest.webmanifest", JSON.stringify({
      name: `${config.shortName} PMS`, short_name: config.shortName, start_url: "/", display: "standalone",
      background_color: "#ececec", theme_color: "#ececec",
      icons: [{ src: "/icon.png", sizes: "192x192", type: "image/png" }],
    }));
    const api = new URL(config.supabaseUrl).origin;
    emit("_headers", readFileSync(new URL("./headers.txt", import.meta.url), "utf8").replaceAll("%API%", api).replaceAll("%WS%", api.replace(/^http/, "ws")));
  },
});

export default defineConfig({
  plugins: [react(), fromConfig()],
  define: { __BUILD__: JSON.stringify(build) },
  server: { port: 4874 },
});
