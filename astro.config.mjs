import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";
import robotsTxt from "astro-robots-txt";
import UnoCSS from "@unocss/astro";
import icon from "astro-icon";
import solidJs from "@astrojs/solid-js";
import svelte from "@astrojs/svelte";

// https://astro.build/config
export default defineConfig({
  adapter: node({
    mode: "standalone",
    host: "0.0.0.0",
    port: 4321.
  }),
  integrations: [
    sitemap(),
    robotsTxt({
      sitemap: [
        "http://localhost:4321/sitemap-index.xml",
        "http://localhost:4321/sitemap-0.xml",
      ],
    }),
    solidJs(),
    UnoCSS({ injectReset: true }),
    icon(),
    svelte(),
  ],

  vite: {
    assetsInclude: "**/*.riv",

    server: {
      proxy: {
        '/api/msonline': {
          target: 'http://login.microsoftonline.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/msonline/, ''),
        },
        '/api/msgraph': {
          target: 'https://graph.microsoft.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/msgraph/, ''),
        },
      },
    },
  },
});
