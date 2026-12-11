# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, cleaning, seamless gutters, permanent outdoor lighting), serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford; Allentown, Lancaster, Harrisburg PA, Hampton NJ + 24 more guard-page towns).
- Core SEO goal: one strong page per town per service, interlinked (hub-and-spoke; `/locations` master hub). Pages reinforce, not compete.
- Tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640 (also SMS/text links). Ads-only sites off-limits (e.g., North Wales ads page).
- Owner "Alex" installs every job; lifetime transferable warranty is the differentiator. Alex install photos preferred as hero imagery.
- GitHub repo (Alexluciano369/lights, main) is source of truth; user pulls into Bolt and forbids hand edits/unauthorized changes. Publish is manual (user taps Publish in Bolt).

## Brand personality & voice

- Local, trustworthy, warranty-forward. Descriptive/local anchor text; town pages use real landmarks/climate; copy unique per page, never duplicated.
- Reviews heading fixed as "What Our Customers Say"; reviewers labeled with real town only. Never fabricate jobs/photos/prices — use TODO placeholders; never ship visible placeholder text.
- Warranty phrasing: CleanGutters' lifetime transferable warranty (in writing) is ours; 40-year limited parts warranty is Gutterglove's on LeafBlaster Pro; Oelo lighting covered by Oelo's written warranty. No "blanket lifetime" phrasing.
- Canonical review stats (sitewide, user-mandated): 47 Google reviews, 4.98 average; JSON-LD "4.98"/"47". Never 45/36/32 or 5.0/4.97/4.9.

## Visual design & UX direction

- Homepage hero: split layout — headline/phone/quote buttons left over dark navy; photo of Alex holding a micro-mesh guard right, rounded corners, full hero height, object-fit cover, object-position center top. Mobile: photo above headline at ~60vh. Asset `alex-owner-gutter-guard-hero.jpg` (~220 KB, <250 KB limit), eager + fetchpriority high; og:image. Old hero image still on ~80 other pages.
- Guard town pages: 10-section template (H1 + county intro, town "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA, Cherry Hill Maps embed with CSP in all three declarations). Per-town copy in data modules; wired into `scripts/generate.mjs`. Home has "The CleanGutters Lighting Advantage" section and "Micro-Mesh Gutter Protection Systems" card.
- Nav/footer live in hand-written markup with multiple styles; 29 blog articles have no top menu (footer-only nav); gutter-guards-guide-south-jersey has no footer. Footer link text "Gutter Guards" everywhere; "Best Gutter Guards Near Me" only as heading on main guards page and one blog title.

## Decisions, constraints & rationale

- Latest work (this turn): replaced the footer town-list block ("Serving 65+/50+ Cities…" heading + NJ:/PA:/DE: paragraphs, ~130 towns) with one line "Serving South Jersey, Eastern PA and Delaware." on 16 pages (home, gutters, gutter-services, gutter-cleaning, gutter-installation, gutter-repair, downspout-services, fascia-soffit-repair, seamless-gutters, same-day-gutter-service, services, lighting, reviews, faq, privacy, terms) + their dist/ copies. Verified no footer contains "Maurice River Township" or "NJ:". Build copies pages as written; generator/data files don't re-add the list. User instructed: keep nav links, Gutter Services links, address (132 Cherry Parke, Cherry Hill, NJ 08002), phone, email, social icons, copyright; no "insured"/license number; don't touch JSON-LD or Terms body town list (Terms has none in body).
- GitHub sync: pulled main to commit 784296a, which already contained this footer change (PR #19) plus three town-page source files not affecting live pages; project now matches GitHub exactly. Ready for user publish.
- Prior syncs: ddaa99d strengthened /gutters (H1 "Gutter Guard Installation in South Jersey, PA & DE", 7-question FAQ) + new /blog/leafblaster-pro-product-review (old blog link 301s to it, `_redirects` updated); 2265e71 refocused Cherry Hill guard *cost* page on pricing (dedupe); 028e29e Cherry Hill guard page / comparison title fixes; 655db08 added 24 `/service-areas/` guard town pages.
- Known rebuild hazard: regenerating overwrites "Gutter Guards vs. Cleaning" blog page with an older version, losing a GitHub-only fix; must be fixed in source to be safe.
- Home page is hand-written, not generated; edits made directly, hand fixes mirrored in generator. Generator is single source of truth for generated pages; stale static folders deleted/regenerated.
- Review stats normalization (47/4.98) complete sitewide; star glyphs removed from rating boxes.
- Earlier publish cycle: /locations town cards grouped by county → `/locations/<town>/gutter-guards`; `/service-areas/<town>` retitled "Gutter Services in <Town>, <State> | CleanGutters Lighting"; guard town pages titled "Gutter Guards in <Town>, <State> | CleanGutters" (≤48 chars); county hubs `/service-areas/county/{camden,burlington,gloucester}-county-nj` (`data/counties.mjs`).
- Town guard pages: ≥900 words unique copy; Service schema areaServed = town; FAQPage schema on every guard page. Preserve every URL; `/service-areas` 301s to `/locations`; each town page links to county hub, `/locations`, `/gutters`, 3–5 coordinate-based neighbors.
- User-requested security audit still outstanding.

## Open questions & assumptions

- "Gutter Guards vs. Cleaning" blog fix lives only in GitHub's copy; must land in generator/source or rebuilds may regress it.
- Awaiting publish of current state (footer change + 784296a sync) and sitemap.xml re-submission in Search Console.
- Hero approval unconfirmed (dark navy left panel, left-aligned desktop text); mobile view unverified.
- Pending approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>`.
- Discrepancy: the 16 edited footers had no "Gutter Guards by Town" 12-town links row (user asked to keep it) — confirm no other footers still have the old town-list block or that row elsewhere.
- Assumed all 74 towns eventually get full 4-service pages (guard pages ~40 towns).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders.
- Open: add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter`?
- Open: when to run the outstanding security audit.