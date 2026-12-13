# Independent re-audit 7 + Google compliance: PR #23, commit 7ffe3c4 (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026, ~8:56–9:20 PM ET. Read-only: nothing committed, pushed, merged or sent.
Build: `npm run build` passed its own checks (133 towns kept, 64 removed, sitemap 186 URLs, no business geo); git status clean after build (committed dist/ == build).
Scripts: /workspace/site-audit-dec12/re7ff/ (re1c6 scripts copied, outputs re-pointed to re7ff; vis.json/blocks.json regenerated from 7ffe3c4 dist).

**Verdict: CLEAN. Part A: 0 must-fix. Part B: 0 must-fix. 0 new optional items.**

## Part A1 — reaudit6 items, verified in rendered dist/
- MF1 fixed: index.html services intro now "Owner-installed protection and lighting from Alex, based in Cherry Hill, NJ." then "Main service". 0 hits site-wide for "priced to hold", "full year", "locked in" (only "blocked"). Build guard extended (priced to hold|locked in).
- MF2a fixed: index card "…so your gutters stay maintenance-free." 0 hits "far less attention"/"far less cleaning".
- MF2b fixed: pine-needles list "Maintenance-free: No gutter cleaning needed".
- MF2c fixed: "stays clearer between visits" gone; section now reads "If you have pine trees and are tired of constant gutter maintenance, micro-mesh is the proven solution. Contact CleanGutters Lighting…". Remaining "between visits" hits are cleaning-only contexts (blog/gutter-guards-vs-cleaning row for regular cleaning; gutter-cleaning-vs-guards-cost table row "Between visits | Gutters fill again… | Gutters stay open").
- MF4 fixed: "Micro-mesh gutter guards keep gutters from overflowing beside the wall. For a typical home they run $2,000–$4,000 installed. A foundation repair is a different trade, and we don't publish a price for it."
- Optional 1 fixed: oelo-vs-diy table row "Oelo manufacturer warranty | Manufacturer terms only | See your written quote" (one table on page).
- Optional 3 fixed: haddonfield, marlton, medford, moorestown, voorhees each now state "<Town> is part of our <County> County, NJ service area." exactly once (dupes.py: 0 repeats).
- (MF3 home-value lines intentionally not changed — owner-approved.)

## Part A2 — changed sentences (git diff 1c6495b..7ffe3c4: 19 files, 19 lines; 5 hand pages ×2 copies, 5 core town data files + their dist pages, generate.mjs build guard)
Each read in rendered context: index intro and card, pine-needles list + closing section, foundation-damage opener, oelo-vs-diy table, and the five town "next door" paragraphs (now start "The next towns over are…" / "Next door are…" / "The suburban neighbors are…"; neighbor towns unchanged and real). No garbling, no duplicates, no orphaned leftovers. Repo-root copies carry the same fixes (formatting differs from minified dist only).

## Part A3 — full sweep (all clean)
- tech3.py: 0 bad links, 0 links via redirect, 0 missing images/CSS urls, 0 dead anchors, 0 bad tel, 0 canonical mismatch/missing, h1 count 1 everywhere, 0 empty headings, titles ≤60, descriptions ≤155 and unique, 0 bad JSON-LD, sitemap 186 URLs: 0 missing, 0 dups, 0 noindex, 0 redirecting, 0 canonical differs, every indexable page included. noindex = the 5 intended pages. /privacy exists.
- One tech3 line "faq answer sentence not visible: faq.html 'See types of gutter guards compared.'" is a whitespace artifact (visible "See types of gutter guards compared ." around a link) — false positive; strict check passes.
- faqstrict.py (answer must directly follow question): 910/910.
- bal.py: 0 tag-balance errors.
- JSON-LD: all parse; 0 streetAddress/postalCode/geo/latitude/foundingDate; aggregateRating only / and /reviews = 4.98 / 47.
- redir.py (417 rules, first-match): 0 chains, 0 loops, 0 missing targets, 0 duplicate sources; only the already-decided trailing-slash shadowed duplicates and /blog?post query rule.
- dupes.py: 0 repeated content sentences within a page (only form boilerplate); adjacency hits only the already-accepted heading-then-paragraph repeats (Marlton "Routes 70 and 73", Mount Laurel heading).
- Review quotes vs 1b73bfb (quotes1b.py): 11 pages, 0 changed, 0 new; q3: 0 altered.
- Facts (facts3/claims/scan3): 0 Licensed/license, 0 LeafBlocker, 0 crew/staff/technician/employee (only "subcontractor" denials); since-2009 always tied to Alex/owner-installed; 1,000+ consistent; 4.98/47 consistent; prices consistent ($2,000–$4,000; $150–$300; no lighting prices); "Registered" + "Fully Insured" only; 0 mosquito; 0 discount/promo/locked quotes; terms "valid for 30 days". Visible ZIPs only in served-ZIP lists (locations, services, cherry-hill, berlin, alloway), no footer ZIP.
- Town overlap and neighbor lines: only the five county-sentence removals changed; neighbor pairs unchanged since reaudit5 verification.

## Part A4 — North Wales conversion (no dist/js, _headers, _redirects, sitemap or NW page changes since 1c6495b)
Form fields lf-name/lf-phone/lf-email required (3); page loads lead-form.js + seo-tracking.js; page sets window.cgLeadAds={value:150,currency:"USD",…}; lead-form.js calls window.cgLead → seo-tracking.js window.cgLead = recordLead → FORM_CONVERSION "AW-18146670851/HZx0COTCwqocEIPygM1D" with ads.value; _headers CSP script-src allows googletagmanager, googleadservices, google.com, googleads.g.doubleclick.net. Privacy link href="/privacy" present.

## Part B — Google compliance (docs re-fetched Dec 12, 2026: developers.google.com/search/docs/essentials/spam-policies 200, sd-policies 200)
- Doorway / scaled content (spam-policies "Doorway abuse", "Scaled content abuse"): LOW, no must-fix. 133 town pages, 8,778 pairs, 8-gram Jaccard mean 0.142, median 0.139, p90 0.200, p99 0.259, max 0.364 (bellmawr/cinnaminson) — identical to reaudit6; unique-shingle share min 0.32, median 0.41.
- Keyword stuffing: unchanged (one county sentence fewer on 5 pages). LOW.
- Hidden text/links, cloaking, sneaky redirects: none; no CSS/JS changes; all 301s to relevant pages.
- Structured data (sd-policies, "don't mark up content that is not visible"): 910/910 FAQ answers visible and adjacent; aggregateRating self-serving = ineligible for stars, not a violation (review-snippet), values match — kept per owner.
- Ads destination (support.google.com/adspolicy/answer/6368661): NW page functional, business name, phone, NJ HIC, working form, privacy link, no offer text. Compliant.
- GBP consistency (support.google.com/business/answer/3038177): "CleanGutters Lighting", 856-874-6640 everywhere, location only "Cherry Hill, NJ", no street address. Compliant.

## Second pass
Every Part A1 fix re-checked with the exact quote in regenerated visible text and raw HTML. Dropped as out of scope / already decided / false positive: tech3 FAQ whitespace artifact; "Minimal clogging: Even if debris accumulates, water still flows" (performance line, not a cleaning-needed claim, dropped in reaudit6 too); "Foam, brush and plastic screen guards … need more upkeep" (other guard types); "between visits" cleaning-only contexts; prevent-ice-dams "20-30 inch snow events" weather description and permanent-vs-traditional C9 electricity arithmetic (pre-existing, accepted in all prior rounds); LED hour ratings; self-serving aggregateRating; trailing-slash shadowed redirects; stale root copies; form boilerplate repeats; heading-then-paragraph repeats.

Note: during this run blocks.py initially wrote /workspace/site-audit-dec12/re1c6/blocks.json (reaudit6 artifact overwritten with 7ffe3c4 data); re7ff scripts now write to re7ff.
