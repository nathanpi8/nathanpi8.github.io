import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export default defineConfig({
  site: "https://nathanpi8.github.io",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
  // Old Jekyll URLs keep working.
  redirects: {
    "/2026/07/19/ebm-via-ce/": "/posts/ebm-via-ce/",
    "/about/": "/",
    "/writing/": "/blog/",
    "/research/": "/blog/",
  },
});
