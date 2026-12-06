# nathanpi8.github.io

Personal site built with [Astro](https://astro.build). It deploys to GitHub Pages on every push to `main`.

## Write a post

```sh
npm run new -- "My post title" essay     # or: research, note
```

This creates `src/content/writing/my-post-title/index.md`. Write in Markdown. Put images in
the same folder and use `![caption](./figure.png)`. The post stays hidden while it has
`draft: true`. Change it to `false`, then push.

Frontmatter fields:

| Field | Meaning |
| --- | --- |
| `title`, `description`, `date` | Title, italic subtitle, publish date |
| `kind` | `essay`, `research` or `note` (the blog filters use it) |
| `epistemic` | Optional "Epistemic status" line at the top |
| `link` | Work published elsewhere (arXiv, Substack). The blog list links out |
| `pdf` | A file in `public/papers/`, linked from the post header |
| `toc` | `false` hides the contents sidebar |
| `draft` | `true` shows the post only in `npm run dev` |

Math uses `$...$` and `$$...$$` (KaTeX). Footnotes use `[^1]`. A line with `---` draws a ⁂ break.

## Edit pages

- About: `src/content/about.md`
- Name, email, social links: `src/site.config.ts`
- Styles: `src/styles/global.css`

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Deploy (one-time setup)

In the GitHub repo, open Settings → Pages and set **Source** to **GitHub Actions**.
After that, `git push` publishes. See `.github/workflows/deploy.yml`.
