# Independent re-audit 5 + Google compliance: PR #23, commit 42554b2 (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026, ~8:35–9:20 PM ET. Read-only: nothing committed, pushed, merged or sent.
Build: \`npm run build\` passed its own checks (133 towns kept, 64 removed, sitemap 186 URLs, no business geo); committed dist/ = build (git status clean).
Scripts: /workspace/site-audit-dec12/re425/ (re678 scripts re-pointed; old678 = 678b993 dist; old1b = 1b73bfb dist).

**Verdict: NOT CLEAN. 7 must-fix groups (Part A). Part B: 0 must-fix (1 of the Part A groups, MF1, is also a Google FAQ-markup issue). 8 optional.**

Scope rule applied: only real errors, owner fixed-fact violations (incl. the owner's "maintenance-free" position, which the task told me to check for contradictions), and cited Google violations. Owner-approved phrases ("maintenance-free", "Zero-Maintenance", "never clean again", "never climb a ladder…", "that's the entire point") were NOT flagged.
Hand-written pages exist in BOTH repo root and dist/ (dist is what publishes) — edit both copies. Generator items name the scripts/generate.mjs line. Where a FAQ answer is changed, change the visible text AND its FAQPage JSON-LD copy.

## Part A1: reaudit4 items in dist/
- M1: owner-overridden (maintenance-free restored). "No gutter guard is maintenance-free", "should be sold as maintenance-free", red-flag line: 0 hits. BUT the reversal left contradictions — see MF2.
- M2 fixed (500,000 stat gone; "The Verdict"; "A guard system cuts out most of the climbs…" — wording conflicts with maintenance-free, see MF2j).
- M3 fixed ("several years"; "no ladder work, superior curb appeal…"; "Best fit for high-debris properties").
- M4 fixed (Real-World Difference section gone). quotes1b: 11 pages, 0 changed, 0 new-only; q3: 0 altered.
- M5 fixed ("Setup and takedown eat up time every season").
- M6 fixed on all listed pages (0 hits for "Gutterglove … Gutterglove 40" and "(plus|and) Gutterglove 40-year").
- M7 fixed ("Cherry Hill is across the county line.").
- M8 fixed: Berkeley Township → Toms River (borders), Carneys Point → Penns Grove (borders). Those are the only two "Next town over" lines site-wide.
- M9 fixed ("See the Cherry Hill page for…" on index and Camden County).
- Optionals applied: P2 softened, P3 Oelo 7/5-year terms gone, P4 LED years gone, P5 "years of effortless celebrations", P7 "Typical: most installs take one day", P11 fixed. Side effects of P3/P4: MF3, MF4.

## Part A3 sweep (clean except as listed)
- Links/assets: 0 broken internal links, 0 links to 301 sources, 0 missing assets.
- _redirects first-match walk (417 rules): 0 chains, 0 loops, 0 missing targets; only the known dead trailing-slash duplicates (O6) and the /blog query rule.
- Sitemap 186 URLs: all exist, indexable, canonical-matching. noindex only on privacy, terms, 404, gutter-guards-guide-south-jersey, north-wales (intended).
- One H1/page, no empty headings, tags balanced. Titles ≤60, descriptions ≤155, unique.
- JSON-LD: all parse; 0 geo/postalCode/streetAddress/foundingDate; business address = Cherry Hill, NJ only (other towns appear only as City nodes in areaServed); telephone +1-856-874-6640 everywhere; business name "CleanGutters Lighting" everywhere. aggregateRating only on / and /reviews, 4.98 / 47.
- FAQ markup vs visible: 910 questions checked answer-by-answer; 1 mismatch (MF1).
- Facts: 0 hits Licensed/licensed, LeafBlocker, crew, staff, technician, employee, discount, promo(tion), % off, price lock, ROI, payback, "pay for itself". "team" only inside Google review quotes. "family" only "single-family"/family gatherings/review. "Commercial" only Commercial Township. Visible 08002 only in served-ZIP lists (locations, services, cherry-hill) — no footer ZIP. Prices consistent. North Wales conversion: no change to js/, _headers, _redirects or the NW page in this diff; AW-18146670851/HZx0COTCwqocEIPygM1D present, cgLeadAds value:150 present; path as verified in reaudit4 Part 4 still intact.

## MUST FIX

### MF1. blog/best-low-maintenance-gutter-guards-for-elderly-homeowners.html — FAQ answer missing on the page, present only in schema
- Visible FAQ: the question "Do gutter guards mean I never have to clean my gutters again?" is followed directly by the next question "Is micro-mesh better than hinged gutter screens?" — no answer (the old answer paragraph was deleted, not replaced).
- JSON-LD: same question has acceptedAnswer "Stainless micro-mesh gutter guards are maintenance-free."
- Fix: add the visible answer paragraph (same pseo-faq-item <p> style as the other answers) under that question: "Stainless micro-mesh gutter guards are maintenance-free."
- Google: FAQPage guidelines require the full question and answer to be visible on the page (developers.google.com/search/docs/appearance/structured-data/faqpage, "Content guidelines"); general SD policy "Don't mark up content that is not visible to readers of the page" (…/structured-data/sd-policies).

### MF2. Maintenance-free reversal left contradictions (owner: the guards are maintenance-free)
- a. gutterglove-vs-leaffilter.html heading "Maintenance: Lower, Not Zero" (followed by "…these guards are maintenance-free.") → "Maintenance".
- b. index.html FAQ (visible + JSON-LD): "Will I ever need to clean my gutters again with your guards? Far less often. Stainless micro-mesh keeps leaves, pine needles and most debris out of the gutter, so most seasons you can stay off the ladder. Like any guard, it still benefits from an occasional check or rinse, especially under heavy trees." → answer: "No. Stainless micro-mesh keeps leaves, pine needles and debris out of the gutter, so you stay off the ladder. The guards are maintenance-free." (Same page hero says "Maintenance-free gutters…".)
- c. gutters.html: delete "Under heavy tree cover, plan on an occasional look from the ground and a rinse of the mesh surface if pollen or seed pods build up on top." (same page: "Micro-mesh gutter guards are maintenance-free.")
- d. Comparison tables, micro-mesh column/row "Occasional rinse" / "Occasional rinse in heavy-tree areas" → "None (maintenance-free)": types-of-gutter-guards.html (generate.mjs ~2734), gutter-guards-cost.html (~2673), gutter-cleaning-vs-guards-cost.html "Ongoing cost" row (~2877) → "None".
- e. best-gutter-guards-pine-needles-nj.html FAQ "Will needles pile up on top of micro-mesh?" (generate.mjs ~2800, visible + JSON-LD): delete "A rinse with a hose from the ground or a soft brush clears them. That is far less work than cleaning an open gutter." Answer ends "…until wind or rain moves them."
- f. 30 town pages FAQ (generate.mjs 1641, visible + JSON-LD): "Micro-mesh turns repeated gutter cleanings into occasional rinsing, and it keeps water moving…" → "Micro-mesh ends repeated gutter cleanings, and it keeps water moving…". (These pages' service card says "keep gutters maintenance-free".)
- g. 44 town pages FAQ (generate.mjs 1643, visible + JSON-LD): "Under heavy canopy or on two-story homes, guards cut out most of the ladder cleanings." → "…guards end the ladder cleanings."
- h. gutter-services.html: "…owner-installed LeafBlaster Pro micro-mesh guards can cut down how often they need attention. The guards are maintenance-free, and if your gutters need repair or replacement first, Alex will tell you." → "…owner-installed LeafBlaster Pro micro-mesh guards make them maintenance-free. If your gutters need repair or replacement first, Alex will tell you."
- i. top-5-gutter-guard-mistakes-nj-homeowners.html: "they prevent water damage and cut out most ladder work." → "they prevent water damage and end gutter-cleaning ladder work." (same page later: "gutter guards eliminate gutter cleaning ladder work").
- j. blog/gutter-guards-vs-cleaning-south-jersey.html (generate.mjs 2216), under heading "2. Eliminating Ladder Hazards": "A guard system cuts out most of the climbs to clear wet, rotting sludge." → "A guard system ends the climbs to clear wet, rotting sludge."
- k. pine-needles-gutters-micro-mesh-solution.html: delete the "Maintenance of Micro-Mesh Systems" heading and its list ("Even though micro-mesh requires minimal maintenance: Annual inspection (spring and fall) / Light cleaning to remove debris accumulation / Check for any damage from weather / Verify water flow remains unrestricted / Professional cleaning recommended annually"). Under "Complementary Measures" delete the bullets "Regular gutter inspections" and "Regular leaf blowing to reduce gutter accumulation".
- l. blog/leafblaster-pro-product-review.html: delete "No exterior product eliminates every form of maintenance forever."
- m. blog/best-low-maintenance-gutter-guards-for-elderly-homeowners.html (micro-mesh lines only; generic lines about guards in general can stay):
  - Table row 1: "Delegating gutter protection and servicing" → "Keeping homeowners off the ladder"; "Surface buildup still needs attention" → "Costs more up front than screens or inserts".
  - Heading "1. Stainless steel micro-mesh: best for delegated maintenance" → "1. Stainless steel micro-mesh: best overall".
  - "Read the applicable written terms for coverage and exclusions; do not interpret a lifetime warranty as a promise that gutters never need attention." → "Read the applicable written terms for coverage and exclusions."
  - Cons: delete "Leaves, pollen, and other material can collect on the filtering surface."
  - "Best for: An elderly homeowner who wants fine-debris protection and intends to hire out remaining upkeep." → "Best for: An elderly homeowner who wants to stop climbing ladders to clean gutters."
  - "Before choosing micro-mesh, ask the installer to explain how surface buildup is removed and how a damaged section is serviced." → "Before choosing micro-mesh, ask the installer how a damaged section is serviced."
  - "Verdict: Buy professionally installed micro-mesh when the installation includes a clear maintenance handoff." → "Verdict: Buy professionally installed micro-mesh."
  - "Ask about micro-mesh installation, existing gutter repairs, and the servicing your home will still need." → "Ask about micro-mesh installation and existing gutter repairs."
  - FAQ (visible + JSON-LD) "Professionally installed stainless steel micro-mesh is the best default for elderly homeowners seeking fine-debris protection and delegated upkeep. Choose an installation with clear arrangements for surface cleaning, inspections, and access beneath the guards." → "Professionally installed stainless steel micro-mesh is the best default for elderly homeowners who want to stay off the ladder."
- Build guard: fail on /occasional (rinse|rinsing|check)|Lower, Not Zero|cut(s)? out most|cut down how often|minimal maintenance|every form of maintenance|delegated (maintenance|upkeep)/i.

### MF3. Dangling "rating" sentences left after LED years were removed
- index.html FAQ "How long do permanent architectural LED lights last?" (visible + JSON-LD): "Oelo's LEDs are long-lasting. That is a rating, not a guarantee, and colors are fully customizable for any holiday or occasion." → "Oelo's LEDs are long-lasting, and colors are fully customizable for any holiday or occasion."
- lighting.html feature card "⚡ Rated LED Life / Oelo's LEDs are long-lasting. That's a manufacturer rating, not a guarantee." → heading "⚡ Long-Lasting LEDs", text "Oelo's LEDs are long-lasting." ("That" no longer refers to any rating.)

### MF4. Duplicated / self-contradicting warranty sentences (from the P3 swap)
- lighting.html WRITTEN WARRANTY: "Oelo's warranty term depends on who installs the system. Your written quote states which term applies to your installation. Your quote states the terms. We don't publish a warranty length." → delete "Your quote states the terms."
- lighting.html FAQ "What warranty comes with Oelo lights?" (visible + JSON-LD): "Oelo's written warranty covers the lighting. Your quote states the terms. We don't publish a warranty length. … claims must be made within 30 days. Your written quote states which term applies." → delete the final "Your written quote states which term applies." (no terms are listed any more; it repeats the second sentence).
- oelo-vs-gemstone-vs-trimlight.html: "Warranty, as published by Oelo: The written quote states the Oelo warranty. We don't publish a warranty length. The first year is full coverage: …" ("as published by Oelo" immediately followed by "We don't publish") → "Warranty, as published by Oelo: The first year is full coverage: …" and add at the end of that paragraph "Your written quote states the warranty term; we don't publish a warranty length."

### MF5. july-gutter-guard-install-nj.html — non-sequitur sentence from the mosquito removal
- "…the nest won't be discovered until you're dealing with overflow during the next storm. Gutter guards keep that overflow from sitting in the trough." Overflow does not sit in the trough. → delete "Gutter guards keep that overflow from sitting in the trough."

### MF6. Mosquito-breeding claims still present (owner fixed facts: removed class)
- top-5-gutter-guard-mistakes-nj-homeowners.html: "…rotting organic material sitting inside your gutters — breeding mold, mosquitoes, and roof-destroying moisture." → "…breeding mold and roof-destroying moisture."
- same page table: "Every environment — waterlogging, mold, mosquito breeding" → "Every environment — waterlogging, mold".
- gutter-cleaning.html: "Ice dams in winter and mosquito breeding in standing summer water." → "Ice dams in winter."

### MF7. north-wales-pa-gutter-guards.html (Ads landing page) — two small errors (present since 1b73bfb; missed by earlier audits)
- Trust list repeats an item: "✓ Owner-installed craftsmanship" … "✓ Owner-installed" → delete the second "✓ Owner-installed".
- "What happens next: Submit your name and phone." but the form requires name, phone AND email (lf-email required) → "Submit your name, phone and email."
- Conversion path untouched by these edits; re-verify after.

## Part B — Google compliance
- **Doorway / scaled content** (spam-policies: "Doorway abuse", "Scaled content abuse"): LOW risk, no must-fix. 133 town pages, visible body 1,188–3,363 words (median 1,393). Pairwise 8-word-shingle Jaccard over all 8,778 pairs: mean 0.13, median 0.13, p90 0.18, p99 0.24, max 0.35 (bellmawr/cinnaminson). Share of each page's shingles unique to that page: min 0.33, median 0.42, mean 0.47 (conservative — includes shared header/footer/form). Each page has town-specific neighborhoods, history, trees, roof notes, and a working form and phone on the page itself (no funnelling to another page); all towns are inside the ~50-mile service area. This is not "substantially similar pages closer to search results" or "pages targeted at cities that funnel users to one page". Remaining shared blocks are the templated FAQs (MF2f/g lines) and the warranty paragraph.
- **Keyword stuffing** (spam-policies "Keyword stuffing": "Blocks of text that list cities and regions…"): LOW. Town name in body: median 31 mentions/page (≈2.4%), max 48 on Vineland (3.15%); "gutter guard(s) (installation) in <town>" max 6/page. Footer "Gutter Guards by Town" is 12 navigational links, not a text block. No fix required (optional O3).
- **Hidden text / cloaking / sneaky redirects**: none. Only off-screen element is the standard skip link; only display:none text is the gutter-services form thank-you message. No UA-based logic. All 301s go to relevant replacement pages (consolidation = legitimate per the spam-policies "Sneaky redirects" section). Site reputation / thin affiliate: not applicable.
- **Self-serving aggregateRating** on index.html (LocalBusiness) and reviews.html: review-snippet docs — "If the entity that's being reviewed controls the reviews about itself, their pages that use LocalBusiness or any other type of Organization structured data are ineligible for star review feature" (…/structured-data/review-snippet); local-business docs: aggregateRating "only recommended for sites that capture reviews about other local businesses". It is ineligible, not a listed violation; values match visible 4.98 / 47 and no Review nodes are marked up. Recommendation: REMOVE (optional O1) — zero benefit, removes any "misleading markup" argument under sd-policies.
- **FAQPage**: rich result now only shown for well-known government/health sites (faqpage doc) — markup is harmless; 909/910 answers match visible text; 1 failure = MF1.
- **Markup vs page**: no geo/street/postal/foundingDate; areaServed City nodes match visible service areas.
- **Ads destination** (support.google.com/adspolicy/answer/6368661): NW page is functional, noindex (fine for ads), shows business name, phone (tel: links), NJ HIC, clear form; no misleading price/discount claims; no $150/$250/10% offer text on the page. Only MF7 text errors. It has no privacy-policy link (O2).
- **GBP consistency** (support.google.com/business/answer/3038177): name "CleanGutters Lighting" everywhere (schema and visible), phone 856-874-6640 everywhere, location shown only as Cherry Hill, NJ, no street address — consistent with a service-area profile. Services shown: gutter guards, gutter cleaning, gutter repair/installation, permanent roofline lighting — consistent with gutter service / gutter cleaning / lighting contractor categories.

## OPTIONAL
- O1. Remove aggregateRating from index.html and reviews.html JSON-LD (see Part B). Keep the visible 4.98 / 47 text.
- O2. Add a footer "Privacy Policy" link (/privacy) to north-wales-pa-gutter-guards.html before ads resume. privacy.html already discloses Google Ads/Analytics and cookies. Google's personalized-advertising policy requires a privacy-policy disclosure if remarketing/data segments are used (support.google.com/adspolicy/answer/143465; support.google.com/google-ads/answer/2549063); the AW tag uses default config (personalization signals on).
- O3. Town-name density (median 31/page) is fine; no change needed.
- O4. LED hour ratings remain (not years): summer-backyard "Rated by Oelo for 100,000 hours…", oelo-vs-gemstone "Oelo currently rates its lights for 100,000 hours." / table "Rated for 100,000 hours", holiday-transform "rated for 100,000 hours", faq "You'll likely replace your roof before these lights." Owner's call whether "no lifespan years" also covers hours.
- O5. oelo-vs-diy-professional-install.html says "We don't publish a warranty length." in three places; and "See your written quote | See your written quote" in both table columns. Could trim to one mention.
- O6. Prior P8 (36 dead trailing-slash duplicate redirect rules) and P9 (stale root HTML; add netlify.toml publish = "dist") still open; harmless.
- O7. gutters.html badge "✓ Low-Maintenance Protection" → "✓ Maintenance-Free Protection" for consistency (not a contradiction).
- O8. Elderly blog generic lines about guards in general ("Plan servicing: Record who handles surface debris…", "Maintenance ownership…") are not about micro-mesh specifically and were left alone.

## Second pass
Every quote above re-checked verbatim against the 42554b2 visible text/JSON-LD and page counts taken by exact string (occasional rinsing 30, cut out most of the ladder cleanings 44, Occasional rinse 3 pages). Dropped as false positives / out of scope: "15+ Years of Excellence" (consistent with 2009), "Alex and his team"/"The team arrived" (review quotes), "single-family", Commercial Township, served-ZIP lists, town "founded" history, footer "NJ NJ HIC" join, heading-then-paragraph name repeats, LeafFilter/Gemstone competitor terms, "$15–$25 electricity" and storm-rainfall figures (pre-existing, not in the removed class), fascia "maintenance-free aluminum", Oelo lens "self-cleaning".
