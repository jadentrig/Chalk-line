# Chalk Line

Job-site notes for framers, carpenters, and the people buying them gifts. Eight articles, written as Markdown. The live site is a static export on GitHub Pages.

The notes are written with AI assistance and reviewed by a working framer in Palmdale, California. There are no affiliate links yet. See [RESEARCH.md](RESEARCH.md) for why these topics, and [CONTENT.md](CONTENT.md) for how to add a note.

Repository: https://github.com/jadentrig/Chalk-line

Live site: https://jadentrig.github.io/Chalk-line/

The path uses the repository name as GitHub stores it, `Chalk-line`, including the capital C.

## Run it locally

```bash
npm install
npm run check
npm run dev
```

The dev server includes the project base path, so the home page is at `/Chalk-line/`.

`npm run build` writes the static site to `out/`. GitHub Actions deploys that folder when `main` changes.

## Visit counts

GitHub Pages cannot run the old private counter. Each public page load sends one request to Abacus, a free counter with no account. The same browser tab does not count a repeat of the same page. Localhost is not counted.

The number is public. Anyone can read it, and anyone can add to it. It is a page-load tally, not unique visitors, and it has no referrer or country.

Read the total without adding a visit:

```text
https://abacus.jasoncameron.dev/get/jadentrig-chalk-line/all
```

The JSON body is `{"value": 12}`. A `404` with `{"error":"Key not found"}` means zero.

Read one page by replacing `all` with a key. Home is `home`. A note's key is its path with slashes turned into hyphens, for example `articles-stocking-stuffers-for-a-framer-under-30`:

```text
https://abacus.jasoncameron.dev/get/jadentrig-chalk-line/articles-stocking-stuffers-for-a-framer-under-30
```

Do not use `/hit/` to read the number. That address adds one. `/stats` on the site shows the same total.

## SEO files

Titles, descriptions, canonicals, Open Graph, and Article plus FAQ JSON-LD are on the notes. Canonicals, the sitemap, and JSON-LD use `https://jadentrig.github.io/Chalk-line/`.

IndexNow key file: `https://jadentrig.github.io/Chalk-line/0e5ed65c8722b1969e3afa833c522310.txt`. After a deploy, `node scripts/indexnow.mjs` submits the public URLs. The key is meant to be public. Do not put a token in this repository.

## Getting found, in a sensible order

Do these after the site is public. None of them require a paid tool on day one.

1. **Google Search Console.** The owner signs in with their own Google account, adds `https://jadentrig.github.io/Chalk-line/` as a URL-prefix property, verifies it, and submits `https://jadentrig.github.io/Chalk-line/sitemap.xml`. On a host subdomain, the HTML file method is the one that works.
2. **Bing Webmaster Tools.** Add the same property. Bing can import from Search Console after Google is verified. Submit the sitemap there too.
3. **IndexNow.** The key file is already on the site. `node scripts/indexnow.mjs` pings IndexNow, which covers Bing. Google does not use IndexNow. Search Console remains the Google record.
4. **Pinterest.** The December 2026 Pinterest spike is holiday decor, which this site should not chase. Pin the practical notes. One pin per note, linked to that note.
5. **Reddit and forums, honestly.** Answer a thread where someone is about to buy the wrong battery or the wrong nailer. Link only if it actually answers the question, and say you wrote it.
6. **Amazon Associates, later.** Apply after the live site has the finished notes, the about page, and the disclosure. Add links only after approval, and update the disclosure in that same change.
7. **Ads, much later.** Talk to AdSense only after Search Console shows real impressions and there are more than these eight notes. Mediavine and Raptive come after tens of thousands of sessions a month.

The first eight notes are a test, not a library. Add a note when a new search question shows up in Search Console, not on a calendar.
