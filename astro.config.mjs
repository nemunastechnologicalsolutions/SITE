import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const redirects = {
  "/request-a-solution": "/contact/",
  "/request-a-quote": "/contact/",
  "/services/technology": "/solutions/",
  "/services/creative-services": "/production/",
  "/portfolio/media": "/production/",
  "/privacy-policy": "/privacy/",
  "/terms-of-service": "/terms/",
};

export default defineConfig({
  site: "https://nemunasts.com",
  output: "static",
  redirects,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: page => {
    const path = new URL(page).pathname.replace(/\/$/, "");
    return !Object.hasOwn(redirects, path) && !path.startsWith("/portfolio/");
  } })],
});
