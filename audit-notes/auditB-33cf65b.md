# Independent final recheck (Audit B): commit 33cf65b

**Verdict: NOT CLEAN.** 6 must-fix groups (about 12 edits). 5 optional or low-confidence notes.

Setup: I worked in my own copy at /workspace/auditB, at HEAD 33cf65b. `npm run build` passed (133 towns, 186 sitemap URLs), and `git status` was clean afterwards, so the committed dist/ matches the build. The site has 191 HTML files. I wrote all the check scripts from scratch; they are in this folder (a1–a7.py, nd.py, el.py, fq.py, rv.py, tq.py, sim.py, nm.py, st.py).

## Checks that passed
- Links and assets: no broken internal links, anchors or assets, and no internal link goes through a 301.
- _redirects: 416 rules with 301!. No chains, no loops, every target exists. The only rule that covers a page that exists is /gutter-guards-guide-south-jersey, the stale noindex page you already decided on.
- Sitemap: 186 unique URLs. All exist, none are noindex, and every canonical matches its URL. Every indexable page is listed. The noindex pages are 404, gutter-guards-guide-south-jersey, north-wales, privacy and terms. robots.txt is fine.
- Page markup: exactly one H1 per page, no empty headings, no duplicate IDs. Titles are 60 characters or less and descriptions 155 or less, all unique.
- JSON-LD: all of it parses. aggregateRating is always 4.98 from 47. There's no geo, postalCode, foundingDate or streetAddress anywhere. The phone in markup is always +1-856-874-6640.
- FAQ markup: 910 FAQPage entries, and every question and answer shows on the page word for word, with the answer right after its question.
- Review quotes: 40 review cards and 9 quotes on town pages, all byte-identical to 1b73bfb.
- Owner's facts: no LeafBlocker, no "Licensed", no street address and no footer ZIP. Every price is $2,000–$4,000 or $150–$300. No discounts, promotions, mosquito claims, payback or ROI. The words crew, team and installers only appear inside review quotes or in general text about other installers.
- North Wales conversion: form #leadForm loads js/lead-form.js, which posts to cpbexrtitabqgrcfucbm.supabase.co/functions/v1/submit-lead. That calls window.cgLead, which is recordLead in seo-tracking.js, firing FORM_CONVERSION "AW-18146670851/HZx0COTCwqocEIPygM1D", with cgLeadAds value 150 USD. The supabase domain is allowed in the CSP connect-src, the page has no meta CSP that could override it, and it links to /privacy.
- Town-page similarity: I used 5-word overlap, counting only sentences that appear on 4 or fewer pages. Across 133 pages the average overlap is 0.083 and the highest is 0.256 (abington and perkasie). I found no keyword stuffing, raw search phrases, hidden text or cloaking.
- Neighbor claims: I checked them against the Wikipedia border lists for Haddon Heights, Voorhees, Gloucester Twp, Lindenwold, Maple Shade, Millville, Bridgeton, Fairfield (Cumberland), Pennsville, Pittsgrove, Upper Deerfield, Vineland, Winslow, Audubon, Bellmawr, Berlin, Delran, Franklin (Gloucester), Cheltenham, Quakertown, Lakewood, Deptford, Evesham, Cherry Hill, Galloway and Penns Grove. Everything is consistent except the items below.

## MUST-FIX
1. **Wrong neighbor on the Bridgeton page** (service-areas/bridgeton-nj.html, source data/copy-nj.mjs): "Fairfield, Hopewell Township, and Deerfield Township are the other Cumberland neighbors." Wikipedia says Bridgeton borders only Fairfield, Hopewell and Upper Deerfield, so Deerfield Township does not border it. Upper Deerfield is already covered in the previous sentence. **Fix:** "Fairfield and Hopewell Township are the other Cumberland neighbors."
2. **Duplicated sentence in a Haddonfield FAQ answer** (service-areas/haddonfield-nj.html; it appears both on the page and in the FAQ markup; source data/core-town-detail.mjs, the faqs entry "Can micro-mesh go on without fastening through original fascia?"): "Soft or original wood that should not be pierced gets repaired or the guard is fitted to sound aluminum another way. Soft wood is repaired, or the guard is fitted to sound aluminum another way." **Fix:** delete the second sentence, "Soft wood is repaired, or the guard is fitted to sound aluminum another way."
3. **"Between" claim on the Maple Shade page** (service-areas/maple-shade-nj.html, source scripts/generate.mjs, the nearby-towns entry for "maple-shade-nj"): "Maple Shade sits between Mount Laurel and Moorestown." Mount Laurel and Moorestown border each other directly. Maple Shade borders both of them from the southwest, so it does not sit between them. **Fix:** "Maple Shade borders Mount Laurel and Moorestown." Audit A flagged this too.
4. **Repeated sentence on the Pike Creek page** (service-areas/pike-creek-de.html, source data/copy-de.mjs): "Hockessin is the neighboring community whose western high-school students are zoned to John Dickinson High School in Pike Creek. The school is in Pike Creek." **Fix:** delete "The school is in Pike Creek."
5. **Duplicated passage on gutters.html** (root gutters.html line 155, copied to dist). The "How gutter guard installation works" paragraph says "He checks gutter condition, pitch, hangers, seams, fascia, and downspouts, and he notes the trees and debris around the house. You then hear whether cleaning, repair, replacement, or gutter guards make the most sense. Cleaning alone is always an option." The inspection cards a few lines further down repeat it almost word for word, including "Cleaning alone is always an option." twice. **Fix:** delete those three sentences from the paragraph so it reads "Alex starts with a free on-site inspection. The written estimate comes after that visit…" Audit A flagged this too.
6. **Unsourced statistics** (owner rule (b): unsourced statistics must stay out). These are in the root HTML files copied to dist:
   - 5-signs-gutters-need-guards.html: "When summer thunderstorms bring 1-2 inches of rain in one hour, overflowing gutters can send roof water…" Change to "When a summer thunderstorm hits, overflowing gutters can send roof water…"
   - same page: "You need frequent professional cleaning (4-6x/year)". Change to "You need frequent professional cleaning".
   - same page: "During summer storms with 5-10x more rainfall, damage accelerates exponentially." Delete the sentence.
   - july-gutter-guard-install-nj.html: "they're the kind of storms that dump 2–3 inches of rain in under an hour, send tree branches flying…" Change to "they're the kind of storms that dump heavy rain fast, send tree branches flying…"
   - same page: "Hurricane remnants regularly bring 4–8 inches of rain to the region in a single event, along with sustained winds of 40–60 mph." Change to "Hurricane remnants can bring heavy rain and strong winds to the region."
   - same page: "in peak season, you might wait 3–4 weeks for an installation appointment". Change to "in peak season, you might wait weeks for an installation appointment".
   - Note: reaudit7 saw these storm figures and chose not to flag them as "pre-existing". The owner never decided them, and they are plain unsourced numbers.

## Optional / low-confidence (not blocking)
- fairfield-nj: "Upper Deerfield and Bridgeton are the inland neighbors." True, but it leaves out others; Wikipedia also lists Deerfield, Greenwich, Hopewell, Lawrence and Millville. Could become "…are among the inland neighbors."
- Voorhees is called "east" of Cherry Hill on index, cherry-hill, haddonfield, voorhees ("the next town east of Cherry Hill") and the Camden County page. Wikipedia puts Voorhees on Cherry Hill's southern border; by compass it's south-east. These are loose directions rather than false ones.
- radnor-pa: "the Schuylkill is the northern edge of this part of the Main Line." Radnor Township doesn't touch the Schuylkill (Upper Merion is in between). The line is vague, since it talks about the Main Line rather than Radnor.
- marple-pa: the top of the page says "Thomas Holme's 1687 map is where the spelling changed from Marpool." Lower down it says "An earlier spelling, Marpool, may have been an error." The two lines lean different ways.
- Footer says "© 2025" in 2026 (not an error).

## Excluded as decided or out of scope
LED hour ratings, the C9 math, ice-dam 20-30 inch, the Bellmawr mail figure, Oelo's "first year includes labor" wording, "maintenance-free" fascia wrap and "self-cleaning" Oelo lens, the elderly-post brush upkeep line, the price-match line, terms.html, the stale noindex guide page, and the "NJ NJ HIC" spacing between footer elements, which isn't an error in the text itself.
