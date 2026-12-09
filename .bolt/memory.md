# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, gutter cleaning, seamless gutters, permanent outdoor lighting) plus a lighting service line, serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford; new coverage: Allentown PA, Lancaster PA, Harrisburg PA, Hampton NJ).
- Core SEO goal: one strong page per town per service, interlinked so pages reinforce rather than compete. Hub-and-spoke model with `/locations` as master hub.
- Monetization/tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640. Ads-only sites are off-limits — never modify them (e.g., North Wales ads page).
- Owner "Alex" personally installs every job; lifetime transferable warranty is the core differentiator. Owner photos of Alex on installs are preferred hero imagery.
- GitHub repo (main branch) is the source of truth; user pulls from GitHub into Bolt and forbids pushing/overwriting GitHub or making unauthorized code/content changes. Publish is manual (user taps Publish in Bolt).

## Brand personality & voice

- Local, trustworthy, warranty-forward. Anchor text descriptive/local; town pages reference real landmarks and climate; copy unique per page, never duplicated.
- Reviews heading fixed as "What Our Customers Say"; reviewers labeled with real town only. Never fabricate jobs, photos, or prices — use clear TODO placeholders; never ship a page displaying placeholder text.
- Warranty phrasing: CleanGutters' lifetime transferable warranty (in writing) is ours; the 40-year limited parts warranty belongs to Gutterglove on LeafBlaster Pro; Oelo lighting covered by Oelo's own written warranty. No "blanket lifetime" phrasing site-wide.
- Canonical review stats (user-mandated, sitewide): 47 Google reviews, 4.98 average. Visible text reads "4.98 from 47 Google reviews"; JSON-LD uses ratingValue "4.98" / reviewCount "47". Never show 45/36/32 counts or 5.0/4.97/4.9 ratings.

## Visual design & UX direction

- Homepage hero: split layout — headline/subheadline/phone + quote buttons on left over dark navy background, photo of Alex holding a micro-mesh guard on the right with rounded corners, full hero height, object-fit: cover, object-position: center top. Mobile: photo above headline at ~60vh. Desktop text left-aligned. Asset: `alex-owner-gutter-guard-hero.jpg` (~220 KB, <250 KB limit), eager + fetchpriority="high"; og:image points to it. Old hero image still used on ~80 other pages.
- Home page copy edits are narrowly scoped ("change nothing else").
- Gutter-guards town pages use a 10-section template (H1 + county intro, town-specific "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA with click-to-call/quote form, Cherry Hill Maps embed with CSP headers in all three declarations).
- Per-town copy lives in dedicated data modules; guard template wired into `scripts/generate.mjs`. Home page has "The CleanGutters Lighting Advantage" section and a "Micro-Mesh Gutter Protection Systems" card.
- Navigation/footer live in hand-written page markup with multiple styles; 29 blog articles have no top menu (footer-only nav); gutter-guards-guide-south-jersey has no footer.
- Footer link text is "Gutter Guards" on every page. "Best Gutter Guards Near Me" remains as a heading on the main gutter guards page and a blog post title only.

## Decisions, constraints & rationale

- Reconciled against GitHub main at commit 7fd42c6 (pull completed; nothing pushed). 46 changed files came in (home page, several service pages, Cherry Hill, Collingswood, Moorestown, Mount Laurel town pages, sitemap) plus 4 new town pages: Allentown PA, Lancaster PA, Harrisburg PA, Hampton NJ. Site now matches GitHub exactly (1,116 files).
- Known rebuild hazard: regenerating overwrites the "Gutter Guards vs. Cleaning" blog page with an older version, losing a fix that exists only in GitHub's copy. Restored from GitHub this cycle; must add the fix to the page's source or it will regress on every rebuild.
- The 13-page footer link typo ("Gutter Guards/a>") is now fixed on GitHub — no longer outstanding.
- Home page is hand-written, not rewritten by `scripts/generate.mjs` — homepage edits are made directly; hand-written page fixes must be mirrored in the generator. Generator is the single source of truth for generated pages; stale static folders deleted/regenerated.
- Review-stats normalization complete: 47 / 4.98 unified across home, reviews, seamless gutters, service-areas hub, legacy town/locations files, service pages, blog posts, guard template, and `scripts/generate.mjs`. Star glyphs removed from rating boxes/badges. Individual reviews, URLs, links, sitemap untouched.
- Earlier publish cycle (6 fixes): Service Areas nav/footer links; /locations town cards grouped by county linking to `/locations/<town>/gutter-guards`; /gutters got "Gutter Guard Installation Near You" section + footer "Gutter Guards by Town" list; `/service-areas/<town>` retitled "Gutter Services in <Town>, <State> | CleanGutters Lighting"; guard town pages titled "Gutter Guards in <Town>, <State> | CleanGutters" (≤48 chars; 4 long town names exceed 60 due to requested format); county hubs `/service-areas/county/{camden,burlington,gloucester}-county-nj` with unique intro, one H1, self-canonical, in sitemap; new `data/counties.mjs`.
- Warranty wording sitewide = "CleanGutters' lifetime transferable warranty, in writing, plus Gutterglove's 40-year limited parts warranty on the LeafBlaster Pro micro-mesh" (exception: 3 LeafFilter mentions on /gutterglove-vs-leaffilter).
- Town guard pages: ≥900 words unique copy each; Service schema areaServed = town; FAQPage schema on every guard page. Preserve every existing URL; `/service-areas` 301s to `/locations`. Each town page links to county hub, `/locations`, `/gutters`, and 3–5 neighbors (coordinate-based backfill). Sitemap grew with the 4 new towns (previously 174 URLs at 12 towns).
- A security audit was previously requested by the user and is still outstanding.

## Open questions & assumptions

- Unresolved source bug: "Gutter Guards vs. Cleaning" blog fix lives only on GitHub's copy; needs to be added to the generator/source or future rebuilds will regress it.
- Awaiting confirmation the user published after this pull, and re-submitted sitemap.xml in Search Console (needed so Google indexes the 4 new town pages).
- New hero: unconfirmed whether user approves the dark navy left panel and left-aligned desktop text; mobile view unverified.
- Broken-link fix pending user approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>`.
- Assumed all 74 towns eventually get full 4-service detail pages (now 16-town build).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders.
- Open: whether to add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter` for consistency.
- Open: when to run the outstanding security audit.