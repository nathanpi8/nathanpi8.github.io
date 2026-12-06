import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { SITE } from "../site.config";
import { getPosts, postHref } from "../lib/posts";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: postHref(p),
    })),
  });
}
