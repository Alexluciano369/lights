# Independent re-audit 6 + Google compliance: PR #23, commit 1c6495b (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026, ~8:50–9:30 PM ET. Read-only: nothing committed, pushed, merged or sent.
Build: \`npm run build\` passed its own checks (133 towns kept, 64 removed, sitemap 186 URLs, no business geo); committed dist/ == build (git status clean).
Scripts: /workspace/site-audit-dec12/re1c6/ (re425 scripts re-pointed; old425 = 42554b2 dist; old1b = re425/old1b = 1b73bfb dist). New: faqstrict.py (answer must immediately follow its question in visible text), scan1-3.py, facts3.py, towndiff.py, overlap.py, dupes.py.

**Verdict: NOT CLEAN. 4 must-fix groups (Part A, 8 edits). Part B: 0 must-fix. 4 optional.**

Scope applied: only real errors, owner fixed-fact violations, cited Google violations. Owner-approved phrases not flagged. Every item below is in a hand-written page that exists in BOTH repo root and dist/ — edit both copies (none come from scripts/generate.mjs).

## Part A1: reaudit5 items, verified in dist/
- MF1 fixed: elderly-blog FAQ "Do gutter guards mean I never have to clean my gutters again?" now shows "Stainless micro-mesh gutter guards are maintenance-free." visibly; matches JSON-LD.
- MF2 a–m fixed: 0 hits site-wide (visible and JSON-LD) for occasional rinse/rinsing/check/look, Lower Not Zero, cut(s) out most, cut down how often, minimal maintenance, every form of maintenance, delegated upkeep/maintenance/servicing, rinse with a hose, rinse of the mesh, Professional cleaning recommended annually, Regular leaf blowing, Regular gutter inspections, surface buildup, maintenance handoff, hire out remaining upkeep, never need attention, Far less often, servicing your home will still need, surface cleaning. Tables now "None (maintenance-free)" / "None". 30-town and 44-town FAQ templates updated (towndiff: exactly 30 and 44 pages, no other town-page sentence changed). Randolph (data/new-towns.mjs) line also fixed.
- MF3 fixed: index "Oelo's LEDs are long-lasting, and colors are fully customizable…"; lighting "⚡ Long-Lasting LEDs / Oelo's LEDs are long-lasting."
- MF4 fixed: lighting.html WRITTEN WARRANTY "Your written quote includes the warranty. We don't publish a warranty length. …"; lighting FAQ ends "…claims must be made within 30 days." (visible = JSON-LD); oelo-vs-gemstone "Warranty: The first year is full coverage: …" and paragraph ends "Your written quote states the warranty term; we don't publish a warranty length."
- MF5 fixed (sentence gone). MF6 fixed: 0 "mosquit" hits anywhere. MF7 fixed: one "✓ Owner-installed craftsmanship" only; "Submit your name, phone and email."
- O2 done (NW footer "· <a href="/privacy">Privacy Policy</a>"). O5 done (oelo-vs-diy now says "We don't publish a warranty length." once; table still "See your written quote" in both columns — see optional). O7 done ("✓ Maintenance-Free Protection").

## Part A2: every changed sentence (git diff 42554b2..1c6495b)
- towndiff over all 191 pages: 34 added / 56 removed distinct sentences, all accounted for by the MF fixes above; each read in rendered context — no garbling, no duplicates, no leftover contradictions in the changed lines.
- Builder change (pseo-faq-item protected and seeded into dedupe): produced no other visible change on any page; no duplicate sentences created; strict FAQ check (below) passes.

## Part A3 sweep (clean except as listed)
- Links/assets: 0 broken internal links, 0 links to 301 sources, 0 missing images/CSS urls, 0 dead anchors, all tel: = 856-874-6640.
- _redirects first-match walk (417 rules): 0 chains, 0 loops, 0 missing targets (only the known dead trailing-slash duplicates and the /blog?post query rule — already decided).
- Sitemap 186 URLs: all exist, indexable, canonical-matching, no dups; every indexable page is in it. noindex only privacy, terms, 404, gutter-guards-guide-south-jersey, north-wales (intended). /privacy exists.
- One H1/page, no empty headings, tags balanced (bal.py: 0). Titles ≤60, descriptions ≤155, unique.
- JSON-LD: all parse; 0 geo/postalCode/streetAddress/foundingDate; address = Cherry Hill, NJ, US only; telephone +1-856-874-6640 everywhere; aggregateRating only on / and /reviews = 4.98 / 47.
- FAQ markup vs visible (strict: answer must directly follow question): 910/910 match.
- Review quotes vs 1b73bfb: 11 pages, 0 changed, 0 new; q3: 0 altered.
- Facts: 0 Licensed/license, LeafBlocker, crew/staff/technician/employee (only "subcontractor" denials; "team" only in a Google review). Since-2009 always tied to Alex. 1,000+ consistent. Prices consistent ($2,000–$4,000; $150–$300; no lighting prices). Warranty wording consistent (lifetime transferable workmanship; Gutterglove 40-year limited parts, transferable to the next owner). Visible ZIPs only in served-ZIP lists, no footer ZIP. "Fully Insured" + "Registered" only. 0 mosquito, 0 LED lifespan years, 0 ROI/payback strings. "Next town over" lines unchanged since reaudit5 (Berkeley→Toms River, Carneys Point→Penns Grove, both verified then).
- North Wales conversion: no change to dist/js, _headers, _redirects since 42554b2. Form #leadForm data-lead-form with lf-name, lf-phone, lf-email all required; lead-form.js calls window.cgLead → seo-tracking.js recordLead (window.cgLead = recordLead) → cgLeadAds send_to AW-18146670851/HZx0COTCwqocEIPygM1D value 150; gtag loaded from googletagmanager.com; CSP script-src allows googletagmanager, googleadservices, google.com, googleads.g.doubleclick.net. Privacy link present.

## MUST FIX

### MF1. index.html — locked-in quote claim (owner fact: no locked-in quotes)
- Services intro: "Owner-installed protection and lighting from Alex, based in Cherry Hill, NJ. Every job is quoted in person and priced to hold for a full year."
- reaudit2 flagged the earlier "price quotes locked in for a full year"; it was reworded, not removed. It also conflicts with terms.html "The quote is valid for 30 days unless otherwise stated."
- Fix: delete "Every job is quoted in person and priced to hold for a full year." (index.html in repo root and dist/).

### MF2. Lines saying the guards still need attention/cleaning (owner: guards are maintenance-free)
- a. index.html, Micro-Mesh Gutter Protection card: "It keeps leaves, pine needles and roof grit out, so your gutters need far less attention." → "It keeps leaves, pine needles and roof grit out, so your gutters stay maintenance-free." (Same page FAQ: "The guards are maintenance-free.")
- b. pine-needles-gutters-micro-mesh-solution.html, list under "The Micro-Mesh Solution": "Low maintenance: Needs far less cleaning than an open gutter" → "Maintenance-free: No gutter cleaning needed"
- c. same page, "The Best Solution for Pine-Heavy Properties": "You'll have a gutter that stays clearer between visits." → delete the sentence.
- Build guard suggestion: fail on /far less (attention|cleaning)|between visits\./ in micro-mesh pages (note "between visits" legitimately appears in the cleaning-only context of blog/gutter-guards-vs-cleaning-south-jersey.html "…drop between visits, an unexpected downpour…" — scope the guard to "stays clearer between visits").

### MF3. Home-value claims (owner fact: payback/ROI claims stay removed; earlier rounds removed the same class)
- a. permanent-lighting-holiday-transform.html, "Beyond the Holidays" list: "Property value: Enhanced curb appeal increases home value" → delete the list item.
- b. faq.html: delete the whole FAQ item "Do permanent lights increase home value?" / "Yes — buyers love upgraded exterior lighting. Improved curb appeal, security benefits, and a permanent system that transfers with the home are strong selling points." — both the visible <details> block and the matching Question in the FAQPage JSON-LD (it is in both).

### MF4. gutter-guards-prevent-foundation-damage.html — garbled sentence
- "Micro-mesh gutter guards for a typical home run $2,000–$4,000 installed, which keeps the overflow from spilling beside the wall." (the relative clause makes the price keep overflow away).
- Fix: "Micro-mesh gutter guards keep gutters from overflowing beside the wall. For a typical home they run $2,000–$4,000 installed."

## Part B — Google compliance (docs fetched Dec 12, 2026)
- **Doorway / scaled content** (developers.google.com/search/docs/essentials/spam-policies — "Doorway abuse", "Scaled content abuse"): LOW, no must-fix. 133 town pages; pairwise 8-word-shingle Jaccard over 8,778 pairs: mean 0.142, median 0.139, p90 0.200, p99 0.259, max 0.364 (bellmawr/cinnaminson) — essentially unchanged from 0.13/0.35 (difference is from the FAQ template lines now being identical across 30/44 pages, plus a slightly different tokenizer). Share of each page's shingles unique to it: min 0.32, median 0.41, mean 0.46 (includes shared header/footer/form). Each page has town-specific history, neighborhoods, trees and roof notes, and its own form and phone; all towns are inside the service area; no funnelling to an intermediate page.
- **Keyword stuffing** (same page, "Keyword stuffing"): LOW; town-name density unchanged from reaudit5 (median ≈31 mentions/page, max 48 Vineland); no city-list text blocks (footer town links are navigation).
- **Hidden text / cloaking / sneaky redirects**: none. No CSS/JS changes in this diff; only off-screen element is the standard skip link; no UA-based logic; all 301s go to relevant replacement pages.
- **Structured data** (…/appearance/structured-data/sd-policies: "Don't mark up content that is not visible to readers of the page"): 910/910 FAQ answers visible and matching. Note: Google has removed the FAQPage documentation ("The FAQ rich result feature is no longer shown in Google Search results", Search Central changelog) — the markup is harmless, but gains nothing.
- **Self-serving aggregateRating** (…/structured-data/review-snippet: "If the entity that's being reviewed controls the reviews about itself, their pages that use LocalBusiness … are ineligible for star review feature"): ineligible, not a violation; values match visible 4.98/47; kept per owner decision.
- **Ads destination** (support.google.com/adspolicy/answer/6368661): NW page functional, original content, business name, phone, NJ HIC, working form, privacy link; no offer/discount text. Compliant.
- **GBP consistency** (support.google.com/business/answer/3038177): name "CleanGutters Lighting" everywhere; phone 856-874-6640 everywhere; location only "Cherry Hill, NJ", no street address (service-area profile); services = gutter guards/cleaning/repair + permanent lighting, consistent with gutter service / gutter cleaning / lighting contractor. Compliant.

## OPTIONAL
- O1. oelo-vs-diy-professional-install.html comparison table row "Oelo manufacturer warranty | See your written quote | See your written quote" — identical in both columns; could merge or leave.
- O2. faq.html "The warranty transfers to the next homeowner — which helps your home's resale value." (no figure; transfer is a fact; left as not an ROI claim).
- O3. Five core town pages (marlton, medford, moorestown, voorhees, haddonfield) repeat "<Town> is part of our <County> County, NJ service area." in two separate sections (pre-existing since 1b73bfb, non-adjacent).
- O4. Elderly blog generic lines about guards in general ("Choose the guard and its future service plan together…", "maintenance ownership is the deciding criterion") — not about micro-mesh specifically; left alone as in reaudit5 O8.

## Second pass
Each must-fix quote re-checked verbatim by grep in dist/ and repo root (both copies contain each). FAQ JSON-LD copy of MF3b confirmed by parsing. Dropped as out of scope / false positives: "Lowest maintenance requirement" (comparative, consistent with zero), "Minimal clogging…" , "virtually maintenance-free" (Oelo lighting), "between visits" in the cleaning-only blog context, "0% APR"/"Warranty less than 10 years" (generic installer-question advice), Bellmawr "4.5 million pieces of mail" and Census/town facts, heading-then-paragraph name repeats (Marlton "Routes 70 and 73", Mount Laurel), served-ZIP lists, "Commercial Township", "Alex and his team" (review), permanent-vs-traditional "may not recover the full cost … at resale" (a caution, not a payback claim), cost-comparison arithmetic on gutter-cleaning-vs-guards-cost (accepted in all prior rounds).
