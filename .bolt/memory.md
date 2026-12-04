# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, gutter cleaning, seamless gutters, permanent outdoor lighting) plus a lighting service line, serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford).
- Core SEO goal: one strong page per town per service, interlinked so pages reinforce rather than compete. Hub-and-spoke model with `/locations` as master hub.
- Monetization/tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640. Ads-only sites are off-limits — never modify them (e.g., North Wales ads page).
- Owner "Alex" personally installs every job; lifetime transferable warranty is the core differentiator.

## Brand personality & voice

- Local, trustworthy, warranty-forward. Anchor text descriptive/local; town pages reference real landmarks and climate; copy unique per page, never duplicated.
- Reviews heading fixed as "What Our Customers Say"; reviewers labeled with real town only. Never fabricate jobs, photos, or prices — use clear TODO placeholders; never ship a page displaying placeholder text.
- Warranty phrasing: CleanGutters' lifetime transferable warranty (in writing) is ours; the 40-year limited parts warranty belongs to Gutterglove on LeafBlaster Pro; Oelo lighting covered by Oelo's own written warranty. No "blanket lifetime" phrasing site-wide.
- Canonical review stats (user-mandated, sitewide): 47 Google reviews, 4.98 average. Visible text reads "4.98 from 47 Google reviews"; JSON-LD uses ratingValue "4.98" / reviewCount "47". Never show 45/36/32 counts or 5.0/4.97/4.9 ratings.

## Visual design & UX direction

- Design untouched through content restructures — changes limited to nav, sections, links. Home-page copy edits are narrowly scoped ("change nothing else").
- Gutter-guards town pages use a 10-section template (H1 + county intro, town-specific "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA with click-to-call/quote form, Cherry Hill Maps embed with CSP headers in all three declarations).
- Per-town copy lives in dedicated data modules; guard template wired into `scripts/generate.mjs`. Home page has "The CleanGutters Lighting Advantage" section and a "Micro-Mesh Gutter Protection Systems" card.
- Navigation/footer live in hand-written page markup with multiple styles; 29 blog articles have no top menu (footer-only nav); gutter-guards-guide-south-jersey has no footer.

## Decisions, constraints & rationale

- Review-stats normalization (latest cycle): all counts/ratings unified to 47 / 4.98 across home, reviews, seamless gutters, service-areas hub and 4 legacy town pages, 60 legacy `locations/<town>/` files (3 lines each), 6 other service pages, blog posts, guard template, and `scripts/generate.mjs` (lines 171, 639, 746, 989) so all generated pages emit the new figures. Wording tweaks were required to fit "4.98 from 47 Google reviews" (e.g., "45 verified Google reviews" → "47 Google reviews"); star glyphs removed from rating boxes on 4 town pages + home and from badges on town service pages; summer-backyard-led-lighting blog line reworded; reviews page H2 "4.98 Out of 5 Stars" + subline (duplicate number flagged to user). Individual review star ratings untouched; review text, URLs, links, sitemap unchanged; legacy Cherry Hill hand-written file updated even though it redirects.
- Earlier publish cycle (6 listed fixes):
  - "Service Areas" → /locations link in main nav + footer on every page (footer-only on blog articles; ads pages excluded).
  - /locations town cards grouped under county headings; each card points to `/locations/<town>/gutter-guards`; Camden/Burlington groups link to new county pages.
  - /gutters received the home page's "Gutter Guard Installation Near You" section; footer has a "Gutter Guards by Town" list linking all 12 town guard pages.
  - `/service-areas/<town>` pages retitled "Gutter Services in <Town>, <State> | CleanGutters Lighting"; towns with /locations pages are short hubs linking their four service pages.
  - Guard town pages titled "Gutter Guards in <Town>, <State> | CleanGutters" (≤48 chars). Four long-town-name hub titles exceed 60 chars due to requested format.
  - County hubs `/service-areas/county/{camden,burlington,gloucester}-county-nj`: unique intro, one H1, self-canonical, links to all county towns, in sitemap; town pages link back to county hub. New `data/counties.mjs`; updates applied via generator at build time (one title, one H1, one canonical per page; valid JSON-LD).
- Still relevant: home head deduped (restored homepage in sitemap.xml); removed 9 dead `/locations/.../gutter-guards` links from home; warranty wording sitewide = "CleanGutters' lifetime transferable warranty, in writing, plus Gutterglove's 40-year limited parts warranty on the LeafBlaster Pro micro-mesh" (exception: 3 LeafFilter mentions on /gutterglove-vs-leaffilter).
- Known unfixed: 16 internal 404s on 5 old/redirecting pages (old /gutter-guards, Cherry Hill, Mount Laurel, Moorestown, Philadelphia) pointing to `/service-areas/<town>/<service>` paths; correct pages exist under `/locations/<town>/<service>` — awaiting user go-ahead.
- Town guard pages: ≥900 words unique copy each (5-word shingles per-town data); Service schema areaServed = town; FAQPage schema on every guard page. Preserve every existing URL; `/service-areas` 301s to `/locations`. Each town page links to county hub, `/locations`, `/gutters`, and 3–5 neighbors (coordinate-based backfill).
- Generator (`scripts/generate.mjs`) is single source of truth; stale static folders deleted/regenerated. Current build: 12-town version, sitemap 174 URLs (171 + 3 county hubs). Changes to hand-written pages must be mirrored in the generator where applicable.

## Open questions & assumptions

- Awaiting user confirmation on: (a) rewriting "4.9" ratings not explicitly listed (done proactively); (b) wording edits needed to insert "4.98 from 47 Google reviews" (e.g., "45+ homeowners", "45 5-Star Reviews"); (c) duplicate 4.98 on the reviews page (H2 + subline).
- Broken-link fix pending user approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>`.
- Assumed all 74 towns eventually get full 4-service detail pages (currently 12-town build).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders; user to click Publish and re-submit sitemap.xml in Search Console.
- Open: whether to add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter` for consistency.