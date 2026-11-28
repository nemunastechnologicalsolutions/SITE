import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://nemunasts.com",
  output: "static",
  redirects: { "/request-a-solution": "/request-a-quote/" },
  devToolbar: { enabled: false },
  // Keep navigation scripts external for the production Content Security Policy.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: page => {
    const { pathname } = new URL(page);
    return !pathname.startsWith("/request-a-solution") &&
      (!pathname.startsWith("/portfolio/") || pathname === "/portfolio/");
  } })],
});
