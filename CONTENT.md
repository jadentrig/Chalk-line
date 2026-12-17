# Adding a note

Public articles are Markdown files in `content/articles/`. One file is one page. The site reads the folder at build time, so a new file needs a rebuild and a republish before it is on the live site.

Name the file with the URL slug: lowercase letters, numbers, and hyphens, ending in `.md`. Example: `content/articles/layout-a-garage-header.md` becomes `/articles/layout-a-garage-header`.

```yaml
---
title: "A specific title people could search"
description: "One or two sentences, roughly 120 to 160 characters, with the search intent in plain language."
date: "2026-12-17"
updated: "2026-12-17"
intent: "How-to"
related:
  - stocking-stuffers-for-a-framer-under-30
faqs:
  - q: "A real question, written the way someone would ask it?"
    a: "A direct answer. This text is also the FAQ schema, so it has to match the visible answer."
---
```

`intent` is a short label such as Gift guide, How-to, or Buyer's guide. `related` is optional and must use existing slugs.

In the body, write in paragraphs, `##` headings, lists, and at least one Markdown table. The renderer supports headings, paragraphs, bullet and numbered lists, blockquotes, tables, links, `code`, **bold**, and *italic*. It does not render raw HTML.

Do not invent specs, prices, star ratings, or "we tested it" claims. If you cite a number, name the public source and the date, and say that prices change. Keep the body between 800 and 1500 words.

Internal links use site paths, for example `[the battery note](/articles/cordless-batteries-in-a-hot-truck)`.

Check the folder before you build:

```bash
npm run check
```

Then `npm run build`. The home page and sitemap pick up the new file on the next deploy to GitHub Pages.
