import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"writing">;

export async function getPosts(kind?: Post["data"]["kind"]) {
  const posts = await getCollection(
    "writing",
    (p) => (import.meta.env.DEV || !p.data.draft) && (!kind || p.data.kind === kind),
  );
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function postHref(p: Post) {
  return p.data.link ?? `/posts/${p.id}/`;
}

export function readingTime(body = "") {
  const words = body
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\$\$[\s\S]*?\$\$/g, "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function formatDate(d: Date, style: "long" | "short" = "long") {
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
