# Independent re-audit 2: PR #23, commit 825065e (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026 (ET). Read-only: nothing was committed, pushed or sent.
Build: \`npm run build\` passed its own checks (133 towns kept, 64 removed, sitemap 190 URLs). The committed dist matches the build (git status clean).

**Verdict: NOT CLEAN. 10 must-fix groups (about 300 individual edits, most of them generator one-liners), plus 9 optional items.**

**What the last batch fixed:** 84 of the 85 must-fix strings from reaudit-5d2b89b are gone. The exception is the Yardley/West Deptford sentence (M7c).
- Every review quote matches 1b73bfb word for word. That covers 11 pages of .review/.review-text/JSON-LD reviewBody, plus a sweep of every review-context quote of 60+ characters across all pages, with 0 altered. Shekitka/Haddonfield is restored.
- No page has an empty heading.
- HTML tag balance is clean on every page.
- Meta descriptions are all 155 characters or fewer. Titles are all 60 or fewer, with no duplicates. Every page has one H1.
- The "500+" modal is gone, and so are the "since 2009" business claims and the retail/team swaps.
- The visible FAQ "Yes." answers are restored.
- The service-areas FAQ matches its schema.
- Schema postalCode is removed everywhere.
- The Aberdeen images are deleted.
- The North Wales image is now local.

**What it broke or left:**
- The 5 removed blog posts are still linked from 9 pages.
- The restored legacy posts brought back dozens of unsourced statistics.
- The dedupe step emptied the "What we recommend in X:" line on 40 town pages.
- The ZIP 08002 is still in the visible footer on 147 pages.
- The North Wales page's own CSP blocks the Google Ads conversion request.

## Method
- **Pass 1:**
  - re825/blocks.py + diff.py: visible blocks on all 195 HTML pages, diffed against 5d2b89b (750 changed blocks, 287 new sentences, all read).
  - quotes1b.py + q3.py: review quotes against 1b73bfb.
  - tech3.py: links, anchors, tel, redirects (query-param rule handled), sitemap, canonicals, robots, H1s, titles/descriptions, images and alt text, forms, JSON-LD, FAQ schema against visible text.
  - bal.py: tag balance.
  - facts2.py, claims.py, pat.py: staff, since, ratings, installs, warranty, prices, %, statistics, insurance, discounts, link-label sentences, dangling "It", "also search", missing spaces.
  - forms.py: every form handler.
  - Manual reading of every new sentence and every restored legacy post.
  - JS traced by hand.
  - Every non-HTML published file read.
- **Pass 2 (verify2.py):** all 87 quoted strings below were re-checked against the 825065e visible text, and 86 were found verbatim. The 87th is the footer ZIP, which isn't on index.html but is on 147 other pages; it was re-checked by grep. False positives removed:
  - faq.html "See types of gutter guards compared." (it is visible; the spacing around the link fooled the script);
  - /blog flagged as a redirect (it's the Netlify query-param rule only);
  - sms: links;
  - the 27 non-data-lead-form forms (all post to the live submit-lead endpoint via inline handlers);
  - "Pine ne" (substring of "Pine needles").
- **Lead endpoint:** https://cpbexrtitabqgrcfucbm.supabase.co/functions/v1/submit-lead is live (GET returns 405 {"success":false,"error":"method_not_allowed"}, which is expected for a POST-only function).

## MUST FIX

### M1. Links to the five removed URLs (16 links on 9 pages, all 301 hops; the brief requires that nothing links to them)
Repoint or remove each one. In related-post lists, delete the <li>.
- top-5-gutter-guard-mistakes-nj-homeowners.html:
  - "Read our full gutter guard ROI analysis — including the cost of skipping pre-installation repairs." → "See what gutter guards cost — including the cost of skipping pre-installation repairs.", linking /gutter-guards-cost.
  - Related link "Do Gutter Guards Pay for Themselves? Full ROI Analysis" (→/gutter-guard-roi-south-jersey) → delete the item, or change it to "Gutter Guard Cost" → /gutter-guards-cost.
- lighting.html:
  - "Read more: permanent lighting cost guide for South Jersey and Oelo DIY vs. professional installation." → "Read more: Oelo DIY vs. professional installation."
  - "💰 What affects permanent lighting cost →" (→/permanent-lights-cost-south-jersey) → delete.
- oelo-vs-gemstone-vs-trimlight.html: "…review the South Jersey permanent lighting cost guide…" (→/permanent-lights-cost-south-jersey) → delete that clause, or link "/lighting" with the text "our permanent lighting page".
- oelo-vs-diy-professional-install.html: "For typical price ranges and what drives cost, see our South Jersey permanent lighting cost guide." This promises price ranges that no longer exist anywhere. → "Your price depends on roofline length, layout and power access, and Alex writes it on a free on-site quote." (merge with the next sentence and drop the link).
- permanent-vs-traditional-lighting.html:
  - Related links "Permanent Lights Cost in South Jersey", "Permanent Lights vs Traditional Christmas Lights" and "How Permanent Lighting Increases Home Value" → delete all three.
  - In-text link "adds curb appeal" (→/permanent-lighting-home-value) → unlink. This text is also duplicated; see M7a.
- faq.html: "See how lighting impacts home value →" and "Read our LED energy savings guide →" → delete both links. Make the same change in the FAQ JSON-LD if the text appears there.
- july-gutter-guard-install-nj.html: related "Gutter Guard ROI: Is It Worth the Investment?" → "/gutter-guards-cost", with the text "What Gutter Guards Cost".
- 4th-july-led-lighting-nj.html: related "How Much Do Permanent Lights Cost in South Jersey?", "Permanent Lights vs. Traditional Christmas Lights" and "How Permanent Outdoor Lighting Increases Home Value" → delete.
- summer-backyard-led-lighting.html: related "How Much Do Permanent Lights Cost in South Jersey?", "Permanent Lights vs. Christmas Lights: The Full Comparison" and "LED Outdoor Lighting Energy Savings: Complete Cost Analysis" → delete.
- Add a build guard: fail if any href points to a path that is a 301 source in _redirects.

### M2. North Wales ad page: its own meta CSP blocks the $150 Google Ads conversion request
- **The JS path itself works:**
  - the inline \`gtag\` is defined in the head;
  - \`window.cgLeadAds={value:150,…,event:"north_wales_lead_submit"}\` is set before \`js/lead-form.js\`;
  - the form#leadForm[data-lead-form] posts to submit-lead;
  - on \`success===true\` it calls \`window.cgLead\`, which deferred \`/js/seo-tracking.js\` has already set to \`recordLead\`;
  - that sends \`conversion\` {send_to:'AW-18146670851/HZx0COTCwqocEIPygM1D', value:150, currency:'USD'} plus \`north_wales_lead_submit\`.
- **But the page's own meta CSP blocks the request.** Browsers enforce both the _headers CSP and this meta CSP, and the stricter one wins. The meta CSP is:
  \`<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://cpbexrtitabqgrcfucbm.supabase.co https://www.google-analytics.com https://www.googletagmanager.com; …">\`
  - gtag sends Ads conversion hits to www.googleadservices.com, googleads.g.doubleclick.net and www.google.com (pagead), using fetch or image beacons. connect-src and img-src block every one of those.
  - GA4 hits go to region1.google-analytics.com (*.google-analytics.com), which is also not allowed.
  - Net effect: the lead is delivered, but the $150 conversion (and the call conversion WkdfCOaV080cEIPygM1D) never reaches Google.
- **Fix:** delete this meta CSP from north-wales-pa-gutter-guards.html so the site-wide _headers CSP applies, or replace it with the same CSP string the other pages use. That one already allows googleadservices.com, googleads.g.doubleclick.net, *.google.com and *.google-analytics.com in connect-src and img-src.
- After publishing, verify with Google Tag Assistant / ?test=1 that no CSP violations appear in the console.

### M3. The business ZIP is still shown in the visible footer on 147 pages
- The footer legal line reads "Cherry Hill, NJ 08002", for example on service-areas/woodbury-nj.html, blog/best-gutter-guards-south-jersey-guide.html (rendered as "Cherry Hill, NJ 08002NJ HIC #13VH14394100") and every town page.
- The rule is that the site shows only "Cherry Hill, NJ" for this service-area business with a hidden address.
- **Fix:** in scripts/generate.mjs, change \`<span>Cherry Hill, NJ 08002</span>\` (line ~838) and \`const legalSpan = "<span>Cherry Hill, NJ 08002</span>"\` (line ~122) to "Cherry Hill, NJ", and replace the same string in the hand-maintained legacy HTML.
- Add a build guard: no visible "NJ 08002" (served-ZIP lists like "08002, 08003, 08034" are fine).
- Also add a space or separator so the blog footer doesn't run "…NJNJ HIC".

### M4. "What we recommend in X:" now has no recommendation (40 town pages; a dedupe regression)
- **Now (bear-de):** "What we recommend in Bear:See how micro-mesh compares with screens, foam and brush guards." (No space after the colon, and the actual recommendation is gone.)
- **At 1b73bfb and 5d2b89b:** "What we recommend in Bear: Stainless micro-mesh, because pine needles and sweetgum balls stay on top of it instead of filling the gutter. See how micro-mesh compares…"
- The dedupe deleted the sentence here because the same sentence also appears later on the page.
- **Pages:** alloway, amity, bear, blackwood, brick, bridgeton, burlington, camden, carneys-point, chester, coopersburg, deptford, florence, glassboro, haddon-township, haddonfield, maple-shade, maurice-river, middletown-de, millville, mount-ephraim, mullica-hill, new-castle, norristown, paulsboro, pennsauken, pennsville, philadelphia, pilesgrove, pittsgrove, pleasantville, salem, sewell, trenton, upper-darby, upper-deerfield, voorhees, west-deptford, willingboro, woodbury.
- **Fix:** exempt the "What we recommend" paragraph from \`dedupeRepeatedSentences()\`, so the recommendation sentence is restored with a space after the colon. If the duplicate later on the page is the concern, drop the later paragraph instead.

### M5. Dangling and SEO-artifact sentences left on the core town pages
Delete each of these:
- mount-laurel-nj: "It is the same place, the same 08054 roofs, and the same on-site estimate." ("It" pointed at the deleted "Mt Laurel" sentence; it now follows "…the towns next door are listed below.")
- moorestown-nj: "It is the same township, the same 08057 roofs, and the same on-site estimate."
- voorhees-nj: "It is the same township and the same on-site estimate."
- haddonfield-nj: "It is the same borough, the same 08033 roofs, and the same on-site estimate." (It now follows "The next towns over are Cherry Hill and Collingswood.", so it says those towns are the same borough.)
- "People also search the same job as gutter guards Marlton NJ." (marlton-nj), plus the same sentence for Moorestown, Medford, Voorhees and Haddonfield (5 pages). This is the same SEO artifact class as M7 in the last audit, reworded.

### M6. Link labels dropped into sentences as if they were place names (generator; 42 instances)
- The town cross-link anchor "Gutter guards in X, NJ" is used as a noun. The worst cases are ungrammatical:
  - index.html: "The borough next door is Gutter guards in Haddonfield, NJ, for Kings Highway…"
  - moorestown-nj: "Next door are Gutter guards in Mount Laurel, NJ and Maple Shade."
  - medford-nj: "The suburban neighbors are Gutter guards in Marlton, NJ and Gutter guards in Mount Laurel, NJ."
  - marlton-nj: "The Pine Barrens side is Gutter guards in Medford, NJ, from the Medford Lakes border to Centennial Lake."
  - voorhees-nj: "Next door are Gutter guards in Cherry Hill, NJ, Gutter guards in Marlton, NJ, and Berlin."
- The remaining 37 are of the form "See Gutter guards in Voorhees, NJ for…" or "East of here, Gutter guards in Voorhees, NJ covers…". They appear on index, gutters, cherry-hill, marlton, mount-laurel, lindenwold, maple-shade, tabernacle, moorestown, medford, berlin, voorhees, collingswood, haddonfield and the county/camden and county/burlington pages.
- **Fix (one change in the generator's town-link helper):** when the link sits inside running prose, make the anchor text just the town name ("Haddonfield", "Mount Laurel"). For example, "The borough next door is Haddonfield, for Kings Highway…" and "See Voorhees for Sturbridge Lakes…".

### M7. Hand-edit damage from 825065e
- **a. permanent-vs-traditional-lighting.html:**
  - "Together, they create a complete exterior lighting package that adds serious curb appeal and adds curb appeal." → "Together, they create a complete exterior lighting package that adds serious curb appeal." (unlink, per M1)
  - "Both permanent Oelo lighting and good-quality landscape LED fixtures use extremely little electricity — very little electricity compared with older incandescent strands." → "Both permanent Oelo lighting and good-quality landscape LED fixtures use very little electricity compared with older incandescent strands."
- **b. hurricane-season-gutter-guards-nj-2026.html:** the empty list label "GutterGlove/LeafFilter:" between the micro-mesh and helmet items → delete. See also M8.
- **c. recent-gutter-guard-projects.html** (carried over from last audit's M5 and still live): "…completed gutter guard projects in Yardley, Pennsylvania; West Deptford, New Jersey." → "…in Yardley, Pennsylvania, and West Deptford, New Jersey."

### M8. Unsourced statistics are back, from restoring the legacy posts from 1b73bfb (rule: no unsourced statistics)
Delete each one, or rewrite it without a number as shown. The simpler alternative is to 301 the worst legacy posts (hurricane, mosquito, ladder-safety, storm-prep) the same way the five cost posts were handled, and remove them from the sitemap and blog index.
- **4th-july-led-lighting-nj:** "Ladder falls send 800,000+ people to the ER every year — permanent lighting eliminates that risk entirely." (flagged last round and still live) → "Permanent lighting takes the holiday ladder work off your list."
- **hurricane-season-gutter-guards-nj-2026:**
  - "Maintain 99% water flow even during intense rainfall"
  - "Micro-mesh Guards: Excellent hurricane performance (99% effectiveness)"
  - "Gutter Helmets: Very good hurricane performance (90%+ effectiveness)"
  - "No Guards: 0% reliability during hurricane (expect overflow)"
  - "Discounts for gutter guards (5-10% in some cases)"
  - "Average 2,000 sq ft home roof area handles 50,000+ gallons of water"
  - "Gutter capacity: 6,000-8,000 gallons per hour maximum"
  - "During hurricane: Gutters must handle 15,000-20,000+ gallons per hour"
  - "Within 1-2 hours, significant damage occurs"
  - "Above-average season predicted by meteorologists" (this is 2026-specific and unsourced)
  - Also delete the overclaim "No possibility of complete blockage".
  - For the guard-type list, keep only "Micro-mesh: handles heavy rain best because fine debris stays on top", or delete the list.
- **gutter-guards-mosquito-prevention:** "Clogged gutters trap 50-500+ gallons of standing water". Also delete the whole "Health Insurance Perspective" block: "Some health insurers recognize home-based disease prevention value and offer:" / "Premium discounts for homes with gutter guards" / "Check with your insurer about potential discounts" (invented).
- **ladder-safety-gutters-lighting:**
  - "Injury risk reduction: 80-90% for most homeowners"
  - "Combined: Reduces annual ladder exposure by 80-90%"
  - "Gutter guards eliminate the #3 cause of ladder injuries"
  - "Typical homeowner: 12-16 hours/year on ladder for gutter cleaning"
  - "Over 5 years: 60-80 hours of ladder time eliminated"
  - the lighting hours list: "Installation: 8-16 hours on ladder annually" / "Removal: 4-8 hours…" / "Total: 12-30+ hours…"
  - Delete the "Time on Ladders Eliminated" block and the "One-Time Installation vs. Annual Risk:" block.
- **south-jersey-storm-season-gutter-prep:**
  - "Average Rainfall: 15-20 inches during summer months"
  - the gallons calculation ("…6,000+ gallons of water in 1 hour", "Result: 3,600-4,200 gallons of water overflow")
  - "Clogged gutters can only handle 30-40% of this volume"
  - "99% fewer clogs during heavy rain"
  - "Eliminates clogging risk permanently" → "Keeps leaves and needles out of the gutter"
- **summer-backyard-led-lighting:** "The average South Jersey family spends 600+ hours outdoors between Memorial Day and Labor Day." together with the next sentence ("That's 25 full days…"), and "It extends your usable living space by 3–4 hours every evening." → "Summer is when you're outside the most, mostly in the evening when daylight fades."
- **july-gutter-guard-install-nj:** "This is the #1 cause of foundation cracks in the region." and "South Jersey averages 15–20 thunderstorm days per summer, with the heaviest rainfall concentrated in July and August." → "Summer thunderstorms are common here, and July and August bring heavy downpours."
- **prevent-ice-dams-gutter-guards:** "The Problem: Clogged gutters are the #1 cause of ice dams in South Jersey." This is false: ice dams come from attic heat melting snow. → "Clogged gutters make ice dams worse by holding meltwater at the roof edge." Also:
  - "Gutter guards eliminate the root cause of ice dams by ensuring water flows freely:" → "Gutter guards help by keeping the gutter clear so meltwater can drain:"
  - delete "Lower roof temperatures: Better air circulation under guards reduces melting".
- **gutter-installation:** "Fewer seams means far fewer leak points — the #1 cause of gutter failure." → "Fewer seams means far fewer leak points."
- **permanent-vs-traditional-lighting:** "Time savings: Over 20 years, permanent lighting saves the average homeowner 280–480 hours of ladder time — that's 12 to 20 full days…" → "Time savings: no more hanging and taking down lights every season."
- **smart-home-lighting-guide:** "Smart controls can reduce outdoor lighting electricity use by 20-30% through optimization and dimming." → delete.
- **pine-needles-gutters-micro-mesh-solution:** "Stops needles completely (not 95%)" → "Keeps needles out of the gutter". Delete "The investment pays for itself quickly".
- **5-signs-gutters-need-guards:** "…affordable insurance against the most common home water damage cause." → "…affordable protection against a common cause of water damage."
- **gutter-guard-installer-questions:** "Typical discount: 5-15% off during slower seasons" → delete.

### M9. Factual conflicts and invented claims
- **Lifetime warranty applied to lighting.** Oelo lighting carries Oelo's 7- or 5-year warranty; only the gutter guards get the lifetime workmanship warranty.
  - july-gutter-guard-install-nj: "Both are professional, one-time installations with lifetime warranties." → "Both are professional, one-time installations backed by written warranties."
  - permanent-vs-traditional-lighting: "You want a lifetime warranty and no recurring maintenance costs" → "You want a manufacturer-warrantied system and no recurring setup work".
  - services.html: "…delivering superior installations backed by lifetime warranties." → "…with a lifetime transferable workmanship warranty on gutter guard installs."
- **"No cleaning ever" conflicts with the site's own wording** ("Guards lower maintenance rather than eliminate it", gutter-services; "Professional cleaning recommended annually", pine-needles).
  - ladder-safety-gutters-lighting: "The Solution: With gutter guards, you eliminate the need for gutter cleaning entirely." → "The Solution: With gutter guards, ladder cleanings become rare instead of routine."
  - Also "No annual gutter cleaning required" → "Far fewer cleanings".
- **Insurance or discount offers that aren't real:**
  - best-time-gutter-guards-nj: "Better pricing: Pre-summer discounts available" and "Seasonal discounts: End-of-season pricing". These imply CleanGutters runs discounts. Delete both.
  - The hurricane and mosquito insurance items are covered in M8.
- **index.html:** "…with price quotes locked in for a full year." Alex has never confirmed this. → end the sentence after "…and Delaware."
- **blog/gutter-guards-vs-cleaning-south-jersey:**
  - "Average Cleaning Cost: $150 to $250 per visit (depending on home height and linear footage)." → "$150 to $300 per visit".
  - "Annual Cost: $300 to $500+ every single year." → "$300 to $600 a year for two cleanings".
  - "…pays for itself in roughly 4 to 6 years…" conflicts with gutter-guards-cost ("would take several years to break even") and gutter-cleaning-vs-guards-cost ("guards may never pay off on cost alone"). → "…can pay for itself over several years for homes that need frequent cleanings…"

### M10. An internal crawl report is published: dist/site-health-report.json (129 KB)
- It's a public file at /site-health-report.json, added in 38ffbec. It lists old 404s (lumberton-nj, hainesport-nj…) and the five removed URLs.
- **Fix:** move it out of dist/ (for example to reports/), or add \`/site-health-report.json /404.html 404\` to _redirects.

## OPTIONAL
- **O1.** north-wales-pa-gutter-guards.html canonical ends in ".html" (the page is noindex, so this is harmless). The form also has \`novalidate\` and lead-form.js doesn't check required fields, so an empty submit reaches the server and returns the error message. Add a simple required-field check.
- **O2.** llms.txt: "Transferable lifetime warranties are available on qualifying gutter protection systems" → "Lifetime transferable workmanship warranty on gutter guard installs; Gutterglove 40-year limited parts warranty". Also add "NJ Registered Home Improvement Contractor #13VH14394100".
- **O3.** gutterglove-vs-leaffilter / gutters.html comparison cell "40-year limited parts, transferable". Confirm that Gutterglove's parts warranty is transferable, or drop "transferable".
- **O4.** faq.html:
  - "We serve 50+ cities…" undersells the 133 towns → "We serve 130+ towns…".
  - "Includes a free design consultation." has no subject → "The quote includes a free design consultation."
  - "If anything fails, we replace it." is broader than a workmanship warranty → "If the installation fails, Alex fixes it."
- **O5.** outdoor-lighting-security-nj:
  - "Integration with alarm and camera systems" (not a service Alex offers) → delete.
  - "Criminals follow basic calculations: … Well-lit homes are the wrong answer to that question." reads confusingly → "A well-lit house is a less inviting target."
- **O6.** gutter-guards-mosquito-prevention: "Homeowner-level gutter guard installation addresses the overlooked breeding site that professionals cannot easily treat." → "A gutter guard covers the breeding spot that spraying programs often miss." Also "Private property systems (focus on public spaces)" is unclear → delete.
- **O7.** Schema \`hasCredential.credentialCategory:"license"\` on every page. Consider "registration", to match the "Registered, not Licensed" rule.
- **O8.** norristown-pa: "They are the neighbors, and they have their own fascia." follows a single-subject sentence → delete.
- **O9.** The town-page voice is still terse and machine-like in bulk ("Leaves are visible from the walk, and the pitch is not.", "One board held fasteners and one did not.", "You pass the campus on the way to the driveway."). It's not broken. A human rewrite of the top 20 towns would help.

## Appendix A: confirmed clean in 825065e
- **sitemap:** 190 URLs; all exist; none noindex, redirected or with a mismatched canonical; every indexable page is in it.
- **_redirects:** the 5 new rules (and their .html variants) go straight to /lighting or /gutter-guards-cost with 301!, with no chains or loops, and the source files are deleted from dist.
- **robots.txt:** fine.
- **noindex:** privacy, terms, 404, gutter-guards-guide-south-jersey, north-wales-pa-gutter-guards. Check that cleangutters-pa.com itself stays noindex; it's a separate site, not in this repo.
- **Links and phone numbers:** no dead internal links or anchors, other than the M1 redirect hops. All tel: links go to 856-874-6640.
- **Forms:** every form posts to the live submit-lead endpoint (168 data-lead-form plus 27 inline-handler forms).
- **JSON-LD:**
  - every block parses;
  - aggregateRating appears only on / and /reviews (4.98, 47);
  - there is no geo, foundingDate, streetAddress or postalCode;
  - FAQ schema matches the visible text on every page.
- **Images:** all exist, have alt text, and are local.
- **Wording:**
  - staff wording appears only in the real Haddonfield review quote;
  - "LeafBlocker", "licensed", "18 years", "family business", "500+" and "shop" all appear 0 times;
  - gutter-guard prices are only $2,000–$4,000 (apart from M9's cleaning figures);
  - there are no lighting prices.
- **Footer:** © 2025 on every footer; HIC #13VH14394100 on every page.

## Appendix B: scripts (in /workspace/site-audit-dec12/re825/)
blocks.py, diff.py, dangle.py, short.py, facts2.py, claims.py, pat.py, quotes1b.py, q3.py, tech3.py, bal.py, forms.py, nw.py, ctx2.py, verify.py (old list), verify2.py + quotes_to_verify.json (this report's quotes). Reference trees: old1b/dist (1b73bfb), old5d/dist (5d2b89b).
