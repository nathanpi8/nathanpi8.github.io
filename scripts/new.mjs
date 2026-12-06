// Usage: npm run new -- "My post title" [essay|research|note]
import { mkdirSync, writeFileSync, existsSync } from "node:fs";

const [title, kind = "essay"] = process.argv.slice(2);
if (!title) {
  console.error('Usage: npm run new -- "My post title" [essay|research|note]');
  process.exit(1);
}
if (!["essay", "research", "note"].includes(kind)) {
  console.error(`Unknown kind "${kind}". Use essay, research or note.`);
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, "")
  .trim()
  .replace(/\s+/g, "-");
const dir = `src/content/writing/${slug}`;
if (existsSync(dir)) {
  console.error(`${dir} already exists.`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
mkdirSync(dir, { recursive: true });
writeFileSync(
  `${dir}/index.md`,
  `---
title: "${title.replace(/"/g, '\\"')}"
description: ""
date: ${today}
kind: ${kind}
tags: []
# epistemic: "Exploratory. I am not confident in the second half."
# link: https://arxiv.org/abs/...   # set this if the work lives elsewhere
# pdf: /papers/${slug}.pdf          # put the file in public/papers/
draft: true
---

Write here. Put images in this folder and use ![caption](./figure.png).

Inline math: $E(x, y)$. Display math:

$$
L = -\log \frac{e^{-E/\tau}}{\sum_i e^{-E_i/\tau}}
$$

A footnote.[^1]

[^1]: Footnotes render at the bottom.
`,
);
console.log(`Created ${dir}/index.md (draft: true, visible only in npm run dev).`);
