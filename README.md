# Chalk Line

Job-site notes for framers, carpenters, and the people buying them gifts. Eight articles, written as Markdown, plus a private pageview counter that stores nothing but the view.

The notes are written with AI assistance and reviewed by a working framer in Palmdale, California. There are no affiliate links yet. See [RESEARCH.md](RESEARCH.md) for why these topics, and [CONTENT.md](CONTENT.md) for how to add a note.

## Run it locally

```bash
npm install
npm run check
npm run dev
```

The dev server uses a local PGlite database in `.pglite/` when `DATABASE_URL` is unset. Do not point `DATABASE_URL` at some other database.

Stats:

- With no token, `/stats` explains that the token is not configured. It does not show numbers.
- To preview the dashboard on this machine only: `CHALKLINE_STATS_DEV_OPEN=1 npm run dev`
- To test the real gate: `CHALKLINE_STATS_TOKEN=any-long-test-value npm run dev`, then submit that value on `/stats`. That value is for your machine. The published app uses a generated token you copy from the Secrets card. Do not commit a token.

`npm run build` builds the site and applies SQL migrations when `DATABASE_URL` is set. The published app gets its own Postgres from `cursor-app.json`.

## Privacy of the counter

`/api/collect` records a pageview for a known public path. It stores the time, the path, the referring domain, a coarse device type, a two-letter country code if the host sends one, and a hash of a random cookie. It does not store IP addresses, names, or the raw user agent. `/stats` and `/api/stats` are the private dashboard and the JSON. Both require the generated `CHALKLINE_STATS_TOKEN` (a browser session after you submit it, or `Authorization: Bearer` for the JSON).

## SEO files

Titles, descriptions, canonicals, Open Graph, and Article plus FAQ JSON-LD are on the notes. `/sitemap.xml` and `/robots.txt` are generated. `/stats` and `/api/` are disallowed and the stats page is `noindex`.

Canonicals, the sitemap, and JSON-LD URLs become absolute when `SITE_ORIGIN` in `src/lib/site.ts` (or a `SITE_URL` environment variable) is the live origin, with no trailing slash. Until then, canonicals are relative paths, which a crawler resolves against the URL it fetched. Set the origin once the public address is final and republish.

IndexNow key file: `/0e5ed65c8722b1969e3afa833c522310.txt`. After the site is public, submit `https://<your-host>/sitemap.xml` to IndexNow or Bing Webmaster Tools using that key.

## Getting found, in a sensible order

Do these after the site is public. None of them require a paid tool on day one.

1. **Google Search Console.** The owner signs in with their own Google account, adds the live URL as a property, verifies it, and submits the sitemap. Verification is a meta tag or a DNS record. DNS only exists once there is a domain. On a host subdomain, the HTML tag or file method is the one that works. Do this first. Nothing else tells you if Google is indexing the notes.
2. **Bing Webmaster Tools.** Add the same property. Bing can import from Search Console after Google is verified, which saves a second verification dance. Submit the sitemap there too.
3. **IndexNow.** The key file is already on the site. When a note is added or updated, ping IndexNow with the key and the URL so Bing and other IndexNow partners recrawl without waiting. Search Console remains the source of truth for Google. Google does not use IndexNow.
4. **Pinterest.** The December 2026 Pinterest spike is holiday decor, which this site should not chase. Pin the practical images: the battery-label checklist, the belt layout, the punch-list order. One pin per note, a large type title, a link to the exact article. Useful DIY gifts are what Pinterest's own holiday post said were up, not mantel styling.
5. **Reddit and forums, honestly.** Answer a thread where someone is about to buy the wrong battery or the wrong nailer. Link only if it actually answers the question, and say you wrote it. Do not drop the homepage into gift megathreads. r/tools, r/carpentry, and local contractor Facebook groups punish a drive-by. A useful comment with no link is fine. A link in your profile is fine.
6. **Amazon Associates, later.** Apply after the site has been public long enough for a reviewer to see finished notes, an about page, and a disclosure that already says there are no affiliate links yet. Add links only after approval, and update the disclosure in the same change. Do not apply with an empty site, and do not add tagged links "just in case" before approval.
7. **Ads, much later.** A network that pays needs traffic you can show. Google AdSense is the first conversation, and only after Search Console shows real impressions and the site has more than eight notes. Mediavine and Raptive are a different conversation, after tens of thousands of sessions a month. Buying traffic to fake that number is how accounts get banned. Skip it.

The first eight notes are a test, not a library. Add a note when a new search question shows up in Search Console, not on a calendar.
