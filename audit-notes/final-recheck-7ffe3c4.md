# Final independent recheck, PR #23 at commit 7ffe3c4
Audited Sat Dec 12, 2026, about 9:00 to 9:45 PM ET. Read-only. Nothing was committed, pushed, merged or sent.
I wrote my own scripts in /workspace/site-audit-dec12/final-recheck/ (check1-3.py, reviews.py, nw.py, texts.json, facts.txt). I read earlier reports only at the end, to drop items already decided.

**Verdict: NOT CLEAN.** 9 must-fix items (about 11 edits) and 5 optional ones.

## Build
HEAD is 7ffe3c4. `npm run build` passed (133 towns, sitemap 186 URLs). git status was clean after the build, so the committed dist/ matches the build. There are 191 HTML files.

## Programmatic checks that passed
- **Links:** 0 broken internal links or assets across 10,890 a, 820 img, 339 script and 235 source. 0 dead anchors and 0 internal links through a 301.
- **_redirects (first match):** 0 chains, 0 loops, 0 missing targets. Only shadow: `/gutter-guards-guide-south-jersey` forces a 301 to /gutters over a stale noindex page that is not in the sitemap. That is harmless.
- **Sitemap:** 186 URLs. All exist, none redirect, all are indexable, and each canonical matches its URL. Every indexable page is in the sitemap. The pages left out are 404, privacy, terms, the North Wales LP and the shadowed guide, all noindex.
- **robots.txt:** OK.
- **Headings, titles and descriptions:** exactly one H1 everywhere, 0 empty headings, titles ≤60, descriptions ≤155, no duplicates.
- **Tag balance:** 0 errors.
- **JSON-LD:** everything parses. 0 geo, postalCode, streetAddress or foundingDate. AggregateRating is 4.98/47 only. Telephone is correct everywhere. Offers carry no lighting prices.
- **FAQPage:** all 910 Q/As are visible and follow their questions. The one hit, faq "See types of gutter guards compared.", was a whitespace artifact.
- **Review quotes:** all 33 quote texts are verbatim in 1b73bfb.
- **Facts:** 0 Licensed, 0 LeafBlocker, 0 street address, 0 crew/staff/technician wording outside review quotes. 4.98/47, 1,000+ and since 2009 (tied to Alex) are consistent. Prices are only $2,000–$4,000 and $150–$300, with no lighting prices. 0 payback/ROI, 0 mosquito, 0 LED lifespan years, 0 locked or year-long quotes. Terms say quotes are valid for 30 days.
- **Town similarity:** 5-word shingles after removing shared boilerplate. Mean Jaccard is 0.10 and the max is 0.41 (Bellmawr vs Cinnaminson). Only 16 pairs are above 0.30, and each page has at least 905 unique words. That is not doorway or scaled content. There is no hidden text and no cloaking or sneaky redirects.
- **North Wales:** form requires name, phone and email. lead-form.js checks required fields, then POSTs to submit-lead, and only on res.ok and success === true does it call window.cgLead. That is recordLead, which sends AW-18146670851/HZx0COTCwqocEIPygM1D with value 150 USD from window.cgLeadAds. _headers CSP allows googletagmanager, googleadservices, doubleclick and google.com for script, connect and img, plus the supabase connect. There is no meta CSP override, and /privacy is linked.

## MUST-FIX
1. **Wrong neighbors**, service-areas/haddon-heights-nj (source data/more-towns.mjs; also update the FAQ JSON-LD copy). Quote: "Yes. Haddon Heights, Haddonfield, Audubon and Mount Ephraim all border each other and are scheduled on the same days." Haddonfield does not border Mount Ephraim (Wikipedia land borders). Fix: "Yes. Haddon Heights borders Haddonfield, Audubon and Mount Ephraim, and all four are scheduled on the same days."
2. **Wrong neighbor**, service-areas/berlin-nj (source scripts/generate.mjs). Quote: "Marlton is the next town north." Berlin borough borders Berlin Twp, Clementon, Lindenwold, Pine Hill, Waterford and Winslow, but not Evesham. Fix: "Marlton is a short drive north."
3. **Wrong neighbor**, service-areas/beachwood-nj (source data/copy-mid.mjs). Quote: "Toms River, the larger town next door, is the direction many callers start with." Beachwood borders Berkeley, Pine Beach and South Toms River, and Toms River Township is across the river. The page's next sentence names the true neighbors. Fix: "Toms River, the larger town across the river, is the direction many callers start with."
4. **Orphan sentence**, gutters.html (root and dist). Quote: "They keep leaves and needles out of the channel." This is a standalone <p> after the roof-edge paragraph, and "They" refers to nothing. Fix: delete the <p>.
5. **Capitalization typo**, gutters.html. Quote: "For the specific micro-mesh Alex installs, See our LeafBlaster Pro product review." Fix: change "See" to "see".
6. **Says micro-mesh still needs cleaning**, gutters.html "Why Cherry Hill Homeowners Choose Us" card. Quote: heading "Reduce Gutter Cleaning", text "Micro-mesh protection keeps most roof debris out, reducing routine cleaning and dangerous ladder work." Fix: heading "No More Gutter Cleaning", text "Micro-mesh protection keeps roof debris out, ending routine cleaning and dangerous ladder work."
7. **Says micro-mesh still needs cleaning**, why-gutter-guards-essential-south-jersey.html list under "How Gutter Guards Solve the Problem". Quote: "Reduce maintenance: Guards need less cleaning than an open gutter". Fix: "Maintenance-free: No gutter cleaning needed". This matches the pine-needles fix from audit 6.
8. **Implies guards only reduce upkeep**, gutter-maintenance-checklist-nj.html. Quote: "Contact CleanGutters Lighting to schedule seasonal professional maintenance or to discuss gutter guard installation to reduce ongoing maintenance needs." Fix: "...or to discuss maintenance-free gutter guard installation."
9. **Raw keyword sentence plus grammar error**, service-areas/marlton-nj (source data/marlton-extra.mjs). Quote: "People search this work as gutter guards Marlton NJ and as gutter guards Evesham NJ. It is the same 08053 roofs and the same on-site estimate." This puts unnatural search phrases into the copy, which is what Google's keyword-stuffing policy describes (https://developers.google.com/search/docs/essentials/spam-policies#keyword-stuffing). "It is the same ... roofs" is also ungrammatical. Fix: "Marlton and Evesham are the same 08053 roofs and the same on-site estimate."

After the fixes, add build guards for these phrases: "all border each other", "next town north", "larger town next door", "Reduce Gutter Cleaning", "need less cleaning", "reduce ongoing maintenance", "People search this work", ", See our".

## OPTIONAL (owner's call; not blocking)
- **terms.html:** "designed to prevent debris buildup and reduce the need for routine gutter cleaning". This is a legal page, and keeping the hedge may be intentional. If not: "designed to keep debris out so routine gutter cleaning isn't needed."
- **gutters.html:** "Show it to Alex. He'll compare it against equivalent materials and warranty and tell you honestly whether he can match or beat it." This is a price-match offer and may conflict with "no discounts or promotions". Ask the owner.
- **faq.html:** "We've installed 1,000+ homes" should be "We've installed gutter guards on 1,000+ homes".
- **lighting.html card:** "Long-Lasting LEDs / Oelo's LEDs are long-lasting." This restates its own heading, but the wording was already decided in audit 6.
- **Stale dist/gutter-guards-guide-south-jersey.html:** it is noindex and force-redirected. Deleting it is optional.

## Dropped in the second pass (false positives or decided)
- Repeated sentences: form boilerplate, FAQ answers restating body text (Lakewood, Warminster, Moorestown, lighting warranty), and heading-then-paragraph repeats.
- Decided items: "15+ Years of Excellence", Bellmawr "4.5 million pieces of mail" (it is on Wikipedia), Census figures, Commercial Township, "breeding mold" (top-5, not mosquitoes), screen/foam guard cleaning lines, the elderly-post insert lines.
- Owner-approved claims.
- Coastal 10-year parts note (from the manufacturer PDF).
- Voorhees "Berlin" (Berlin Township borders Voorhees).
