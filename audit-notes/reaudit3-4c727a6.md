# Independent re-audit 3: PR #23, commit 4c727a6 (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026, about 8:00–8:45 PM ET. Read-only: I committed, pushed and sent nothing.
Build: \`npm run build\` passed its own checks (133 towns kept, 64 removed, sitemap 186 URLs, no business geo). The committed dist/ matches the build (git status clean after building).

**Verdict: NOT CLEAN. 10 must-fix groups (about 70 individual edits: 40 of them are one repeated generator phrase, 13 are redirect lines), 1 decision item, 11 optional.**

## What 4c727a6 fixed (verified in the built dist/)
- **M1:** all 16 links to the five removed posts are gone (0 hits for every old anchor text), and no page links to any 301 source (tech3 "link via redirect" = 0).
- **M2:** no page-level CSP meta tag remains (0 files with http-equiv="Content-Security-Policy"). _headers is the only policy. It allows:
  - script-src: googletagmanager, googleadservices, www.google.com, googleads.g.doubleclick.net
  - img-src: *.google-analytics.com, *.g.doubleclick.net, googleadservices, *.google.com
  - connect-src: the same Google hosts plus the cpbexrtitabqgrcfucbm.supabase.co submit endpoint
  - frame-src: googletagmanager
  The old meta CSPs were stricter subsets of _headers, so removing them drops nothing.
- **North Wales conversion path traced (M2/O1):**
  1. The inline gtag config runs (AW-18146670851, G-E7NG44429T).
  2. \`window.cgLeadAds={value:150,currency:"USD",event:"north_wales_lead_submit",…}\` is set before js/lead-form.js loads.
  3. form#leadForm[data-lead-form] has required name, phone and email fields, no novalidate attribute, and a .form-status element.
  4. lead-form.js blocks an empty submit, then POSTs to submit-lead. When it gets success===true it calls window.cgLead, which is set to recordLead by the deferred /js/seo-tracking.js.
  5. recordLead sends conversion {send_to:"AW-18146670851/HZx0COTCwqocEIPygM1D", value:150, currency:"USD", transaction_id} plus north_wales_lead_submit.
  Both JS files parse, and every referenced file exists. The relative paths js/lead-form.js and assets/north-wales-roofline.webp resolve correctly from /north-wales-pa-gutter-guards. Nothing blocks the conversion.
- **North Wales URLs:** the canonical is now https://cleangutterslighting.com/north-wales-pa-gutter-guards, and /north-wales-pa-gutter-guards.html 301s to it.
- **M3:** "NJ 08002" is gone from every page. The only remaining 08002 occurrences are served-ZIP lists (locations, services, cherry-hill-nj zip list). The blog footer is separate spans: "Cherry Hill, NJ" then "NJ HIC #13VH14394100".
- **M4:** all 133 town pages have a non-empty "What we recommend in X: …" line, each with a space after the colon. The wording has a new problem (see N8).
- **M5:** all "It is the same …" and "People also search" sentences: 0.
- **M7:** fixed (a, b, c).
- **M8 and M9:**
  - Every quoted statistic and claim is gone (checked one by one, 0 hits).
  - The hurricane, mosquito and ladder-safety posts 301 to /gutters, and storm-prep 301s to /gutter-cleaning. Their files are deleted.
- **M10:** dist/site-health-report.json is gone.
- **Sitemap:** 186 URLs, all existing, all indexable, all matching their canonicals. Every indexable page is in it.
- **O1, O2, O4, O5, O7, O8:** fixed. credentialCategory is "registration" on all 298 nodes. llms.txt now has the workmanship and parts warranty line plus the NJ Registered HIC line.
- **Review quotes:** byte-identical to 1b73bfb. quotes1b: 11 pages, 0 changed. q3 review-context sweep: 0 altered.
- **Clean everywhere:**
  - tag balance
  - one H1 per page, no empty headings
  - titles ≤60 and descriptions ≤155, all unique
  - every JSON-LD block parses; no geo, foundingDate, streetAddress or postalCode
  - addresses are locality/region only
  - aggregateRating only on / and /reviews (4.98/47)
  - FAQ schema matches visible text (the one flag, faq.html "See types of gutter guards compared.", is visible; it is the known spacing false positive)
  - no missing images, JS or CSS
  - all tel: links go to 856-874-6640
  - 0 hits for "licensed", "LeafBlocker" and "family-owned"; staff wording appears only in real review quotes
- **Large PR deletions (origin/main...4c727a6, 447 deletions):** all intended.
  - 175 blog JSON files
  - 64+64 removed town pages
  - 9 redirected posts (root and dist)
  - 12 legacy /locations/<town>/ trees, each covered by a _redirects rule
  - 6 Aberdeen images
  - 3 *.outline.txt files
  - site-health-report.json
  - dist/gutter-guards/index.html (covered by /gutter-guards → /gutters)
  No referenced asset, JS, CSS or nav page was deleted (0 missing references across all 191 pages).

## MUST FIX

### N1. Two-hop redirect chains in _redirects (9 URLs; Netlify uses the first matching rule)
- Line 5: \`/ladder-safety-gutter-guards-permanent-lighting /ladder-safety-gutters-lighting 301!\` points at a URL that now 301s to /gutters. → Change it to \`/ladder-safety-gutter-guards-permanent-lighting /gutters 301!\`
- Line 8: \`/gutter-guards-mosquito-prevention-south-jersey /gutter-guards-mosquito-prevention 301!\` → Change it to \`/gutter-guards-mosquito-prevention-south-jersey /gutters 301!\`
- Seven removed-town .html URLs. The early generic rules, for example line 97 \`/service-areas/aberdeen-md.html /service-areas/aberdeen-md 301!\` and line 143 \`/service-areas/ocean-city-nj.html /service-areas/ocean-city-nj 301!\`, win over the later direct rules (lines 306–318). So each of these hops twice: aberdeen-md, atlantic-city-nj, brigantine-nj, cape-may-court-house-nj, cape-may-nj, ocean-city-nj, wildwood-nj. → Delete those 7 early "X.html → /service-areas/X" lines, or emit the direct rules before the generic .html list.
- Cleanup in the same edit: delete the 4 dead duplicate rules that are shadowed by lines 17/19/21/23:
  - line 58 \`/gutter-guards-mosquito-prevention.html /gutter-guards-mosquito-prevention 301!\`
  - line 66 \`/hurricane-season-gutter-guards-nj-2026.html /hurricane-season-gutter-guards-nj-2026 301!\`
  - line 68 \`/ladder-safety-gutters-lighting.html /ladder-safety-gutters-lighting 301!\`
  - line 91 \`/south-jersey-storm-season-gutter-prep.html /south-jersey-storm-season-gutter-prep 301!\`
- Build guard (first match wins): fail if any rule's target is itself the source of an earlier-matching 301. Root _redirects is written from the same body, so it will match.

### N2. M6 is only partly done: the "Gutter guards in X, NJ" link label is still used as a noun inside sentences (7 sentences on 4 pages)
- index.html: "See Gutter guards in Cherry Hill for micro-mesh installation across the township, from Kingston Estates to Erlton." → "See Cherry Hill for micro-mesh installation across the township, from Kingston Estates to Erlton."
- gutters.html:
  - "See Gutter guards in Haddonfield, NJ for Kings Highway, the Estate Section and Birdwood, and Gutter guards in Moorestown, NJ for Main Street, Stanwick, Lenola and Laurel Creek." → "See Haddonfield for Kings Highway, the Estate Section and Birdwood, and Moorestown for Main Street, Stanwick, Lenola and Laurel Creek."
  - "Gutter guards in Voorhees, NJ covers Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon." → "Voorhees covers Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon."
  - "Gutter guards in Marlton, NJ is Evesham Township, from Kings Grant and Brush Hollow to Marlton Lakes and Greentree." → "Marlton is Evesham Township, from Kings Grant and Brush Hollow to Marlton Lakes and Greentree."
  - "Gutter guards in Medford, NJ covers Taunton Lakes, Birchwood Lakes, Deerbrook and Centennial Lake." → "Medford covers Taunton Lakes, Birchwood Lakes, Deerbrook and Centennial Lake."
- service-areas/medford-nj.html: "The suburban neighbors are Gutter guards in Marlton, NJ and Gutter guards in Mount Laurel, NJ." → "The suburban neighbors are Marlton and Mount Laurel."
- service-areas/voorhees-nj.html: "Next door are Gutter guards in Cherry Hill, NJ, Gutter guards in Marlton, NJ, and Berlin." → "Next door are Cherry Hill, Marlton and Berlin."
- Source: the label map in scripts/generate.mjs around lines 1720–1745 (\`"marlton-nj": "Gutter guards in Marlton, NJ"\` and similar) is still used for in-prose anchors. Use plain town names there.
- Build guard: fail if a <p> containing other text has an <a> whose text starts with "Gutter guards in ". Standalone link lists and card links are fine.

### N3. oelo-vs-gemstone-vs-trimlight.html: the M1 swap produced two links to the same page in one sentence
- Now: "See our permanent outdoor lighting service, see our permanent lighting page, and learn how permanent lighting can improve nighttime visibility." Both links go to /lighting.
- → "See our permanent outdoor lighting service and learn how permanent lighting can improve nighttime visibility." Keep the /lighting and /outdoor-lighting-security-nj links.

### N4. july-gutter-guard-install-nj.html: payback, unsourced statistic, insurance-discount claim, duplicate phrase
- a. "Both pay for themselves within a few years." This is a payback claim, and it covers lighting too. → Delete it.
- b. "And both eliminate the ladder work that sends thousands of homeowners to the emergency room every year." This is an unsourced statistic, the same class as the deleted 800,000 ER line. → "And both take the ladder work off your list."
- c. Delete the whole "The insurance angle" block: heading + "Some homeowner's insurance policies in South Jersey include discounts or credits for preventive home improvements. Gutter guards that prevent water damage may qualify. It's worth asking your insurance agent — the worst they can say is no." This is an invented discount claim, the same class as the mosquito "Health Insurance Perspective" block removed last round.
- d. "Summer thunderstorms are common here" opens two paragraphs on the same page: "Summer thunderstorms are common here, and a clogged gutter sends that water against the foundation." and "Summer thunderstorms are common here, and July and August bring heavy downpours." → Change the first one (Soil type section) to "When a clogged gutter overflows, that water ends up against the foundation."
- e. Install-time conflict between pages:
  - this page: "The entire process for a typical South Jersey home takes 2–4 hours." and "Installation takes 2–4 hours"
  - gutter-guard-installer-questions.html: "Typical: 6-10 hours for average home"
  → Delete the "Typical: 6-10 hours for average home" line in installer-questions (keep "Look for: Realistic timeline based on linear feet"). Alternatively, replace both july figures with "Most homes are finished in one day", which matches gutter-installation.html "Most single-family installations are completed in a single day."

### N5. top-5-gutter-guard-mistakes-nj-homeowners.html: payback claim
- "Gutter guards are one of the best returns on investment you can make for your home — they prevent water damage, eliminate dangerous ladder work, and can pay for themselves within a few years."
- → "Gutter guards are one of the most practical upgrades you can make for your home — they prevent water damage and cut out most ladder work."

### N6. gutter-guard-installer-questions.html: the discount question survived (M8 removed only its "Typical discount" line)
- "Question 14: Are there seasonal discounts available?" / "Look for: Spring/fall promotions common in industry" / "Ask: What promotions are available now?"
- This invites customers to ask for promotions that CleanGutters doesn't offer. → Delete the Question 14 block and renumber Questions 15–17 to 14–16. Nothing on the page states a total count of questions.

### N7. blog/best-gutter-guards-south-jersey-guide.html: lifetime warranty attributed to the product, and "since" framed as the company
- "This is the system that carries a lifetime clog-free warranty." This attributes a lifetime warranty to LeafBlaster Pro. The manufacturer's warranty is 40-year limited parts, and terms.html says "not a manufacturer's lifetime warranty." → "Alex backs every LeafBlaster Pro install with CleanGutters' lifetime transferable workmanship warranty, including a free return if the guard clogs."
- List item "Lifetime clog-free warranty — transferable to the next owner, so it becomes a real selling point when you list the house." It sits in the product-feature list. → "CleanGutters' lifetime transferable workmanship warranty — it transfers to the next owner, so it becomes a real selling point when you list the house."
- "After more than fifteen years of installing gutter protection across the Delaware Valley, we've standardized on LeafBlaster Pro by GutterGlove for reasons that matter specifically in this region:" This ties the experience to "we", the company formed in 2025. → "Alex has installed gutter protection across the Delaware Valley since 2009, and he has standardized on LeafBlaster Pro by GutterGlove for reasons that matter specifically in this region:"

### N8. The 40 hand-rewritten recommendation lines repeat the town name (repeated adjacent phrase)
- Pattern: "What we recommend in Woodbury: Micro-mesh for Woodbury, because oak leaves and maple seeds pack the short downtown runs."
- → Drop "for <Town>". For example: "What we recommend in Woodbury: Micro-mesh, because oak leaves and maple seeds pack the short downtown runs."
  - Where the phrase carries a house type, keep only the house type: Camden "Rigid micro-mesh for row houses, because…", Glassboro "Micro-mesh, because…", Philadelphia "Rigid micro-mesh on houses with a real roof edge, because…", Trenton "Rigid micro-mesh, because short gutters…".
  - Maurice River: "Stainless micro-mesh for Maurice River, because…" → "Stainless micro-mesh, because…"
- Pages (40): alloway-nj, amity-pa, bear-de, blackwood-nj, brick-nj, bridgeton-nj, burlington-nj, camden-nj, carneys-point-nj, chester-pa, coopersburg-pa, deptford-nj, florence-nj, glassboro-nj, haddon-township-nj, haddonfield-nj, maple-shade-nj, maurice-river-nj, middletown-de, millville-nj, mount-ephraim-nj, mullica-hill-nj, new-castle-de, norristown-pa, paulsboro-nj, pennsauken-nj, pennsville-nj, philadelphia-pa, pilesgrove-nj, pittsgrove-nj, pleasantville-nj, salem-nj, sewell-nj, trenton-nj, upper-darby-pa, upper-deerfield-nj, voorhees-nj, west-deptford-nj, willingboro-nj, woodbury-nj.
- The strings live in scripts/generate.mjs.

### N9. service-areas/marlton-nj.html: the M6 rewrite left a meaningless sentence
- "Marlton borders both townships next door. See Mount Laurel and Cherry Hill."
- → "Mount Laurel and Cherry Hill are the townships next door."

### N10. "Never clean again" claims (same class as M9; they contradict gutter-services "Guards lower maintenance rather than eliminate it" and the elderly-homeowners post "No gutter guard eliminates all gutter maintenance.")
- gutter-installation.html: "Pair new gutters with GutterGlove micro-mesh guards so you never clean them again." → "Pair new gutters with GutterGlove micro-mesh guards so cleanings become rare."
- seamless-gutters.html: card heading "Never Clean Again" → "Clean Far Less Often".
- faq.html (it appears twice on the page): "With micro-mesh gutter guards professionally installed, you never climb a ladder to clean gutters again." → "With micro-mesh gutter guards professionally installed, ladder cleanings become rare." Update the FAQ JSON-LD text to match if it contains the sentence.

## DECISION ITEM (not counted above; needs a ruling)
- **D1. Gutterglove parts warranty called "transferable".** The brief says it should NOT be called transferable. But the manufacturer PDF the site cites (leafblasterpro.com …/LeafBlaster-Pro-40-YEAR-LIMITED-PARTS-WARRANTY-Updated-7.1.2025.pdf, fetched tonight) says: "This warranty is transferable to any subsequent Owner." The site matches that source:
  - gutters.html: "The parts warranty is transferable when you keep the warranty document and the original receipt, and claims have to be made within 90 days." and "Transferable when you keep the warranty document and original receipt."
  - gutterglove-vs-leaffilter.html: "Transferable to later owners."
  The agent removed "transferable" only from the gutters.html comparison cell, so the same page is now inconsistent with itself.
  - Recommendation: keep the sourced wording and update the brief.
  - If the brief rule stands, delete those three phrases instead.

## OPTIONAL
- **O1.** CSP frame-src lacks https://td.doubleclick.net. Newer gtag Ads tags sometimes inject a td.doubleclick.net iframe. That doesn't block the conversion hit (it goes by fetch/img to googleadservices/google.com, which is allowed), but adding https://td.doubleclick.net to frame-src avoids console CSP errors. Verify with ?test=1 and Tag Assistant after publishing.
- **O2.** Softer "never" lines:
  - gutter-repair.html: "Add micro-mesh gutter guards after repair so debris never causes overflow again." → "…so debris rarely causes overflow."
  - same-day-gutter-service.html: "Ask about gutter guards so clogs never cause an overflow again." → "…so clogs stop causing overflows."
  - index.html heading: "Never Climb a Ladder Again"
  - july: "(spoiler: almost nothing)"
- **O3.** Town FAQ on 44 pages: "Under heavy canopy or on two-story homes, guards usually pay for themselves compared with repeated cleanings". This sits uneasily with gutter-guards-cost "would take several years to break even". → "…guards usually cost less over time than repeated cleanings."
- **O4.** Remaining soft, unsourced numbers or claims:
  - outdoor-lighting-security-nj: "Well-lit exteriors dramatically reduce the risk of break-ins…"
  - summer-backyard-led-lighting: "Your family uses the patio 5–6 nights a week…"
  - july: "Alex has worked on hundreds of these homes"
  - why-gutter-guards-essential: "Most guards require cleaning only 1-2 times per year vs. 4-6 times"
  - blog guide: "…pull water through at more than double the volume of a normal rainstorm"
  - downspout-services: "3x4 oversized downspouts — move up to 40% more water"
  - permanent-lighting-holiday-transform: "Installation takes 8-12 hours…"
- **O5.** service-areas/lindenwold-nj FAQ: "Do you do multi-unit buildings and rental properties in Lindenwold? Yes…" This is residential, but confirm it fits "no commercial work".
- **O6.** service-areas.html: "We also take gutter guard jobs at the Jersey Shore (Atlantic City, Ocean City, the Wildwoods and Cape May), in Lancaster County and in the Lehigh Valley." The town pages for these areas were removed as over 50 miles. Confirm Alex still takes these jobs.
- **O7.** Repo root (not dist/) still has site-health-report.json, *.outline.txt, and source HTML with "foundingDate": "2009". This is harmless only if Netlify/Bolt publishes dist/. Confirm the publish directory is dist.
- **O8.** About 51 town pages repeat one body sentence verbatim in their FAQ answer (for example "It stops heavy oak leaves and the small seeds and flowers that pass through screens."). It isn't broken.
- **O9.** reviews.html title "5-Star Gutter Guard Installer" sits next to the real 4.98 rating. Consider "Top-Rated".
- **O10.** Town-page voice (previous O9) is still not addressed. This was intentional.
- **O11.** gutter-guard-installer-questions: "Look for: 5-10 year labor warranty" undersells Alex's own lifetime workmanship warranty. Consider "Look for: a written labor warranty (Alex's is lifetime and transferable)".

## Method
- **Pass 1 (scripts in /workspace/site-audit-dec12/re4c7/):**
  - blocks.py + diff.py: all 191 pages against 825065e (1,034 changed blocks, 290 new sentences, every one read).
  - dangle.py.
  - tech3.py: links, redirects as links, sitemap, canonicals, H1, titles/descriptions, images, JSON-LD, FAQ.
  - Independent first-match _redirects chain and target checker.
  - Asset reference checker (src/href/srcset, including absolute site URLs).
  - bal.py, quotes1b.py + q3.py, facts2.py, claims.py, pat.py, forms.py, nw.py.
  - Raw-HTML banned-term greps (including meta and JSON-LD).
  - lead-form.js and seo-tracking.js read and parsed (node vm).
  - _headers CSP read.
  - Manufacturer warranty PDF fetched.
- **Pass 2:**
  - All 40 quoted must-fix and optional strings were re-checked against the 4c727a6 visible text: 40/40 found verbatim.
  - The 40-page N8 list was regenerated with a case-insensitive regex.
  - The redirect chains were re-checked by line number.
- **False positives removed:**
  - permanent-vs-traditional "You're renting…" (still present; the diff mis-matched a block)
  - oelo-vs-diy "How long does professional installation take?" (answer intact; the new price sentence is a separate <p> after the table)
  - "crew" (matched "screw")
  - "Gutter guards in nearby towns:" headings and card links
  - "address" in JSON-LD (locality/areaServed only)
  - the faq.html FAQ visibility flag
  - "nospace" hits in index.html (not in visible text)
  - form-duplicate sentences (main form plus modal)
