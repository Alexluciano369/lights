# Project memory

## Product intent & audience

- cleangutterslighting.com: gutter services (gutter guards, gutter cleaning, seamless gutters, permanent outdoor lighting) plus a lighting service line, serving ~74 towns across NJ/PA/DE (South/Central Jersey, Philly suburbs, Main Line, Bucks/Montgomery/Delaware counties, New Castle, Harford).
- Core SEO goal: one strong page per town per service, interlinked so pages reinforce rather than compete. Hub-and-spoke model with `/locations` as master hub.
- Monetization/tracking stack on every page: GA4 (G-E7NG44429T), Google Ads (AW-18146670851) with conversion label, shared `seo-tracking.js`, phone 856-874-6640. Ads-only sites are off-limits — never modify them.
- Owner "Alex" personally installs every job; lifetime transferable warranty is the core differentiator.

## Brand personality & voice

- Local, trustworthy, warranty-forward. Anchor text is descriptive/local ("Gutter guards in Marlton"), never generic ("click here").
- Town pages reference real neighborhoods/landmarks and local climate; copy is unique per page, never duplicated.
- Reviews section heading is fixed as "What Our Customers Say"; reviewers labeled with their real town only — never fabricate local claims. Never invent jobs, photos, or prices — use clear TODO placeholders ("TODO: Alex to add real photos and job details", pricing placeholder).
- Warranty phrasing convention: CleanGutters' lifetime transferable warranty (in writing) is ours; the 40-year limited parts warranty belongs to Gutterglove on LeafBlaster Pro micro-mesh (10 years coastal, labor not included); Oelo lighting covered by Oelo's own written warranty. Avoid "blanket lifetime" phrasing — removed site-wide.

## Visual design & UX direction

- Design must remain untouched through content restructures — changes limited to navigation, sections, and links unless asked. Home-page copy edits are similarly scoped ("change nothing else").
- Gutter-guards town pages follow a 10-section template: H1 "Gutter Guard Installation in <Town>, <State>" + county intro; town-specific "why" section; jobs placeholder (3 photo slots + case-study frame); "Owner-installed by Alex"; pricing placeholder; "What Our Customers Say"; FAQ; nearby-towns links; CTA (click-to-call, quote form, "Free estimate, owner-installed, lifetime transferable warranty"); shared Google Maps embed of the Cherry Hill shop (keyless embed form; CSP headers updated in all three declarations).
- Per-town copy lives in dedicated copy data modules; the guard template is wired into `scripts/generate.mjs`.
- Home page has "The CleanGutters Lighting Advantage" section (heading "Long-Term Peace of Mind" retained) and a "Micro-Mesh Gutter Protection Systems" card with bullet list.

## Decisions, constraints & rationale

- Home page warranty wording standardized: Advantage paragraph now states lifetime transferable warranty in writing + Gutterglove 40-year limited parts warranty on LeafBlaster Pro + Oelo written warranty; card bullet changed to "Lifetime transferable warranty + 40-year Gutterglove parts warranty".
- Site-wide phrase audit done: "blanket lifetime" eliminated (only existed in old home paragraph; rebuild cleared it). "40-year" appears in 9 places across 3 pages (home, `/gutters` meta/FAQ/schema/comparison table, `/gutterglove-vs-leaffilter` comparisons), all correctly attributing 40 years to Gutterglove's manufacturer warranty — no conflicts.
- `/locations/<town>/gutter-guards` pages rebuilt with ≥900 words unique copy each; uniqueness measured by 5-word shingles over per-town data (intro + why + FAQs) — shared template sections excluded from overlap checks.
- Service schema: areaServed = that town, provider = home-page LocalBusiness; FAQPage schema on every guard page.
- Preserve every existing URL; `/service-areas/<town>` are short town hubs linking to `/locations/<town>/<service>` detail pages; `/service-areas` 301s to `/locations`.
- Detail-page title pattern: "<Service> in <Town>, <ST> | Lifetime Transferable Warranty | CleanGutters", shortened to "Lifetime Warranty" when needed (< 60 chars). All titles/H1s site-wide unique.
- Every town page links to its county hub, `/locations`, `/gutters`, and 3–5 neighboring towns' guard pages; neighbor backfill uses nearest towns by coordinates when a county has too few towns.
- Generator is single source of truth; stale static folders deleted/regenerated; old `/gutter-guards` 301s to `/gutters`. Sitemap: 441 URLs, excludes redirected paths.

## Open questions & assumptions

- Assumed all 74 towns get full 4-service detail pages, beyond the ~17 priority towns originally listed.
- Pending: Alex to supply real job photos/details and pricing ranges for TODO placeholders; user to Publish and re-submit sitemap in Search Console.
- Open decision: `/gutters` and `/gutterglove-vs-leaffilter` never mention the lifetime transferable warranty — user may want that language added there for consistency.