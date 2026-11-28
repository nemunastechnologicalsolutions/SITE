import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://nemunasts.com",
  output: "static",
  devToolbar: { enabled: false },
  // Keep navigation scripts external for the production Content Security Policy.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: page => !new URL(page).pathname.startsWith("/portfolio/") || new URL(page).pathname === "/portfolio/" })],
});
