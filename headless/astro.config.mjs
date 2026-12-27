// @ts-check
import { cpSync } from "node:fs";
import { legacyRoutes, pageForSection } from "../src/public/legacyRoutes.js";
import { defineConfig } from 'astro/config';
import wix from "@wix/astro";
import wixPages from "@wix/astro-pages";

import react from "@astrojs/react";
import wixHostingAdapter from "@wix/astro-wix-hosting-adapter";

// Keep one source for both the direct Wix pages and the temporary GitHub embed.
// Exclude the HTML from public files so Astro handles the page URLs and redirects.
for (const file of ["assets", "styles.css", "script.js"]) {
  cpSync(new URL("../site/" + file, import.meta.url), new URL("./.public/" + file, import.meta.url), { recursive: true });
}

const redirects = Object.fromEntries(Object.entries(legacyRoutes).map(([path, section]) => {
  const target = section === "gallery" ? "/what-we-buy" : "/" + pageForSection(section);
  return [path, target];
}));

export default defineConfig({
  publicDir: "./.public",
  redirects: { ...redirects, "/index.html": "/", "/what-we-buy.html": "/what-we-buy" },
  integrations: [wix(), wixPages(), react()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),

  image: {
    domains: ["static.wixstatic.com"],
  },

  output: "server",
});