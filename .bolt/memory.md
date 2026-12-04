# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, gutter cleaning, seamless gutters, permanent outdoor lighting) plus a lighting service line, serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford).
- Core SEO goal: one strong page per town per service, interlinked so pages reinforce rather than compete. Hub-and-spoke model with `/locations` as master hub.
- Monetization/tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640. Ads-only sites are off-limits — never modify them.
- Owner "Alex" personally installs every job; lifetime transferable warranty is the core differentiator.

## Brand personality & voice

- Local, trustworthy, warranty-forward. Anchor text descriptive/local; town pages reference real landmarks and climate; copy unique per page, never duplicated.
- Reviews heading fixed as "What Our Customers Say"; reviewers labeled with real town only. Never fabricate jobs, photos, or prices — use clear TODO placeholders.
- Warranty phrasing: CleanGutters' lifetime transferable warranty (in writing) is ours; the 40-year limited parts warranty belongs to Gutterglove on LeafBlaster Pro; Oelo lighting covered by Oelo's own written warranty. No "blanket lifetime" phrasing site-wide.

## Visual design & UX direction

- Design untouched through content restructures — changes limited to nav, sections, links. Home-page copy edits are narrowly scoped ("change nothing else").
- Gutter-guards town pages use a 10-section template (H1 + county intro, town-specific "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA with click-to-call/quote form, Cherry Hill Maps embed with CSP headers in all three declarations).
- Per-town copy lives in dedicated data modules; guard template wired into `scripts/generate.mjs`. Home page has "The CleanGutters Lighting Advantage" section and a "Micro-Mesh Gutter Protection Systems" card.

## Decisions, constraints & rationale

- Latest publish cycle (scope: fix listed issues only):
  - Home "Gutter Guard Installation Near You": removed 9 dead links (/locations/sewell-nj, abington-pa, cinnaminson-nj, deptford-nj, gloucester-township-nj, haddon-township-nj, main-line-pa, richboro-pa, yardley-pa `/gutter-guards`); kept working links.
  - Home head deduplicated — one `<title>`, one canonical; the duplicate canonical had been dropping the homepage from sitemap.xml, now restored.
  - Home JSON-LD `sameAs`: three TODO placeholder URLs deleted.
  - Warranty wording replaced sitewide (guards page, 12 town pages, generated benefit cards, /faq, services page, Medford search description, each in visible text + hidden search data) with: "CleanGutters' lifetime transferable warranty, in writing, plus Gutterglove's 40-year limited parts warranty on the LeafBlaster Pro micro-mesh." Exception: 3 mentions on /gutterglove-vs-leaffilter describing LeafFilter's own no-clog guarantee were intentionally left.
  - Broken-link check (189 pages): 16 internal 404s remain — on 5 old/redirecting pages (old /gutter-guards, Cherry Hill, Mount Laurel, Moorestown, Philadelphia) pointing to `/service-areas/<town>/<service>` paths; correct pages exist under `/locations/<town>/<service>`. Unfixed — awaiting user go-ahead.
- Warranty conventions: Gutterglove's 40-year manufacturer warranty correctly attributed in 9 places across home, `/gutters`, and `/gutterglove-vs-leaffilter`.
- Town guard pages: ≥900 words unique copy each; uniqueness via 5-word shingles on per-town data only. Service schema areaServed = town; FAQPage schema on every guard page. Preserve every existing URL; `/service-areas` 301s to `/locations`; detail titles "<Service> in <Town>, <ST> | Lifetime Transferable Warranty | CleanGutters" (shortened if <60 chars); all titles/H1s unique. Each town page links to county hub, `/locations`, `/gutters`, and 3–5 neighbors (coordinate-based backfill).
- Generator is single source of truth; stale static folders deleted/regenerated. Current build: 12-town version, sitemap 171 URLs.

## Open questions & assumptions

- Broken-link fix pending user approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>`.
- Assumed all 74 towns eventually get full 4-service detail pages (currently 12-town build).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders; user to click Publish and re-submit sitemap in Search Console.
- Open: whether to add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter` for consistency.