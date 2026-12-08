# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, gutter cleaning, seamless gutters, permanent outdoor lighting) plus a lighting service line, serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford).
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

- Homepage hero (current): split layout — headline/subheadline/phone + quote buttons on left over dark navy background, photo of Alex holding a micro-mesh guard on the right with rounded corners, full hero height, object-fit: cover, object-position: center top. Mobile: photo above headline at ~60vh. Desktop text left-aligned. Asset: `alex-owner-gutter-guard-hero.jpg` (~220 KB, <250 KB limit), eager + fetchpriority="high"; og:image points to it. Old `hero-friendly-gutter-protection.jpg` removed from home only — still used on ~80 other pages.
- Design otherwise untouched through content restructures — changes limited to nav, sections, links. Home-page copy edits are narrowly scoped ("change nothing else").
- Gutter-guards town pages use a 10-section template (H1 + county intro, town-specific "why", jobs placeholder, owner-installed, pricing placeholder, reviews, FAQ, nearby towns, CTA with click-to-call/quote form, Cherry Hill Maps embed with CSP headers in all three declarations).
- Per-town copy lives in dedicated data modules; guard template wired into `scripts/generate.mjs`. Home page has "The CleanGutters Lighting Advantage" section and a "Micro-Mesh Gutter Protection Systems" card.
- Navigation/footer live in hand-written page markup with multiple styles; 29 blog articles have no top menu (footer-only nav); gutter-guards-guide-south-jersey has no footer.
- Footer link text is "Gutter Guards" on every page (verified post-pull). "Best Gutter Guards Near Me" remains as a heading on the main gutter guards page and a blog post title only.

## Decisions, constraints & rationale

- Project was reconciled against GitHub main (beyond commit fb2b025): Bolt already matched exactly; nothing pulled/changed. GitHub main includes one newer commit fixing a line on the "Gutter Guards vs. Cleaning" blog page.
- Cherry Hill service area page confirmed to have 3 Cherry Hill-specific FAQs (Barclay Farm/Kingston Estates, Chapel Hill split-level vs Woodcrest ranch, older 5-inch gutters).
- Known bug on GitHub: on 13 pages (12 main town pages + main gutter guards page), the footer link has a markup typo rendering stray characters ("Gutter Guards/a>"). Left unfixed per user's no-changes instruction; fix offered.
- Home page is hand-written, not rewritten by `scripts/generate.mjs` — homepage edits are made directly; changes to hand-written pages elsewhere must be mirrored in the generator. Generator is the single source of truth for generated pages; stale static folders deleted/regenerated.
- Review-stats normalization complete: all counts/ratings unified to 47 / 4.98 across home, reviews, seamless gutters, service-areas hub, legacy town/locations files, service pages, blog posts, guard template, and `scripts/generate.mjs`. Star glyphs removed from rating boxes/badges; reviews page H2 "4.98 Out of 5 Stars" + subline (duplicate number flagged). Individual reviews, URLs, links, sitemap untouched.
- Earlier publish cycle (6 listed fixes): Service Areas nav/footer links; /locations town cards grouped by county linking to `/locations/<town>/gutter-guards`; /gutters got "Gutter Guard Installation Near You" section + footer "Gutter Guards by Town" list; `/service-areas/<town>` retitled "Gutter Services in <Town>, <State> | CleanGutters Lighting"; guard town pages titled "Gutter Guards in <Town>, <State> | CleanGutters" (≤48 chars; 4 long town names exceed 60 due to requested format); county hubs `/service-areas/county/{camden,burlington,gloucester}-county-nj` with unique intro, one H1, self-canonical, in sitemap; new `data/counties.mjs`.
- Still relevant: home head deduped (restored homepage in sitemap.xml); removed 9 dead `/locations/.../gutter-guards` links from home; warranty wording sitewide = "CleanGutters' lifetime transferable warranty, in writing, plus Gutterglove's 40-year limited parts warranty on the LeafBlaster Pro micro-mesh" (exception: 3 LeafFilter mentions on /gutterglove-vs-leaffilter).
- Town guard pages: ≥900 words unique copy each (5-word shingles per-town data); Service schema areaServed = town; FAQPage schema on every guard page. Preserve every existing URL; `/service-areas` 301s to `/locations`. Each town page links to county hub, `/locations`, `/gutters`, and 3–5 neighbors (coordinate-based backfill). Current build: 12-town version, sitemap 174 URLs (171 + 3 county hubs).
- A security audit was previously requested by the user and is still outstanding.

## Open questions & assumptions

- Awaiting user decision on fixing the 13-page footer link typo (exists on GitHub too).
- Awaiting confirmation the user published after the GitHub reconciliation, and re-submitted sitemap.xml in Search Console.
- New hero: unconfirmed whether user approves the dark navy left panel and left-aligned desktop text (unrequested additions); mobile view unverified.
- Broken-link fix pending user approval: repoint 16 old `/service-areas/<town>/<service>` links to `/locations/<town>/<service>` (correct pages exist there).
- Assumed all 74 towns eventually get full 4-service detail pages (currently 12-town build).
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders.
- Open: whether to add lifetime transferable warranty language to `/gutters` and `/gutterglove-vs-leaffilter` for consistency.
- Open: when to run the outstanding security audit.