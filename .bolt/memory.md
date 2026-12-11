# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, cleaning, seamless gutters, permanent outdoor lighting), serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford; Allentown, Lancaster, Harrisburg PA, Hampton NJ + 24 more guard-page towns).
- Core SEO goal: one strong page per town per service, interlinked (hub-and-spoke; `/locations` master hub). Pages reinforce, not compete.
- Tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640 (also used in SMS/text links). Ads-only sites off-limits (e.g., North Wales ads page).
- Owner "Alex" installs every job; lifetime transferable warranty is the differentiator. Alex install photos preferred as hero imagery.
- GitHub repo (Alexluciano369/lights, main) is source of truth; user pulls into Bolt and forbids hand edits/unauthorized changes. Publish is manual (user taps Publish in Bolt).

## Brand personality & voice

- Local, trustworthy, warranty-forward. Descriptive/local anchor text; town pages use real landmarks/climate; copy unique per page, never duplicated.
- Reviews heading fixed as "What Our Customers Say"; reviewers labeled with real town only. Never fabricate jobs/photos/prices — use TODO placeholders; never ship placeholder text visible.
- Warranty phrasing: CleanGutters' lifetime transferable warranty (in writing) is ours; 40-year limited parts warranty is Gutterglove's on LeafBlaster Pro; Oelo lighting covered by Oelo's written warranty. No "blanket lifetime" phrasing.
- Canonical review stats (sitewide, user-mandated): 47 Google reviews, 4.98 average ("4.98 from 47 Google reviews"; JSON-LD "4.98"/"47"). Never 45/36/32 counts or 5.0/4.97/4.9.

## Visual design & UX direction

- Homepage hero: split layout — headline/phone/quote buttons left over dark navy; photo of Alex holding a micro-mesh guard right, rounded corners, full hero height, object-fit cover, object-position center top. Mobile: photo above headline at ~60vh. Asset `alex-owner-gutter-guard-hero.jpg` (~220 KB, <250 KB limit), eager + fetchpriority high; used as og:image. Old hero image still on ~80 other pages.
- Guard town pages: 10-section template (H1 + county intro, town "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA, Cherry Hill Maps embed with CSP in all three declarations). Per-town copy in data modules; template wired into `scripts/generate.mjs`. Home page has "The CleanGutters Lighting Advantage" section and a "Micro-Mesh Gutter Protection Systems" card.
- Nav/footer live in hand-written markup with multiple styles; 29 blog articles have no top menu (footer-only nav); gutter-guards-guide-south-jersey has no footer. Footer link text is "Gutter Guards" everywhere; "Best Gutter Guards Near Me" only as a heading on the main guards page and one blog title.

## Decisions, constraints & rationale

- Latest sync (this turn): pulled GitHub main to commit ddaa99d ("SEO: strengthen /gutters; static LeafBlaster Pro review page") — 18 updated + 2 new files, no hand edits. Build ran clean, reverted nothing; all 1,398 files verified matching GitHub. /gutters now targets generic gutter-guard searches with H1 "Gutter Guard Installation in South Jersey, PA & DE" and a 7-question FAQ; new /blog/leafblaster-pro-product-review ("LeafBlaster Pro Review: Is It Worth It? | CleanGutters"); old blog link for it 301s to the new page; `_redirects` updated to match GitHub. Ready for user publish.
- Prior sync 2265e71: refocused Cherry Hill gutter guard *cost* page on pricing, linked to main Cherry Hill guard page (dedupe vs search competition); SMS links open a text to 856-874-6640. Earlier: 028e29e strengthened Cherry Hill guard page, removed "LeafBlaster" from comparison-page title/H1; 655db08 added 24 `/service-areas/` guard town pages, sitemap/county title updates, Lakewood/Newark DE/Cape May links.
- Known rebuild hazard: regenerating overwrites "Gutter Guards vs. Cleaning" blog page with an older version, losing a GitHub-only fix. This build didn't trigger it; fix still needs to land in source to be safe.
- Home page is hand-written, not generated; edits made directly, hand fixes mirrored in generator. Generator is single source of truth for generated pages; stale static folders deleted/regenerated.
- Review stats normalization (47/4.98) complete across home, reviews, seamless gutters, service-areas hub, legacy files, service pages, blog, guard template, generator; star glyphs removed from rating boxes.
- Earlier publish cycle: Service Areas nav/footer links; /locations town cards grouped by county → `/locations/<town>/gutter-guards`; /gutters "Gutter Guard Installation Near You" section + footer town list; `/service-areas/<town>` retitled "Gutter Services in <Town>, <State> | CleanGutters Lighting"; guard town pages titled "Gutter Guards in <Town>, <State> | CleanGutters" (≤48 chars); county hubs `/service-areas/county/{camden,burlington,gloucester}-county-nj` (unique intro, one H1, self-canonical, in sitemap; `data/counties.mjs`).
- Town guard pages: ≥900 words unique copy; Service schema areaServed = town; FAQPage schema on every guard page. Preserve every URL; `/service-areas` 301s to `/locations`; each town page links to county hub, `/locations`, `/gutters`, 3–5 neighbors (coordinate-based).
- Footer "Gutter Guards/a>" typo fixed on GitHub. User-requested security audit still outstanding.

## Open questions & assumptions

- "Gutter Guards vs. Cleaning" blog fix lives only in GitHub's copy; must be added to generator/source or future rebuilds may regress it.
- Awaiting publish of ddaa99d and sitemap.xml re-submission in Search Console (indexing of new town pages).
- Hero approval unconfirmed (dark navy left panel, left-aligned desktop text); mobile view unverified.
- Pending approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>`.
- Assumed all 74 towns eventually get full 4-service pages (guard pages ~40 towns).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders.
- Open: add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter`?
- Open: when to run the outstanding security audit.