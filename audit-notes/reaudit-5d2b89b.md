# Independent re-audit: PR #23, commit 5d2b89b (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026 (ET). Read-only: nothing was committed, pushed or sent.
Build: \`npm run build\` passed its own checks (133 towns, 64 removed, sitemap 195 URLs). The committed dist matches the build (git status clean).

**Verdict: NOT CLEAN. 16 must-fix groups, 9 optional items.**

The last batch fixed most of the previous list (#contact buttons, 18 years, family business, commercial card, Aberdeen, Gutterglove lifetime, ratingCount, priceRange, public blog JSON, outline files). But it also caused new damage:
- **Regex price-stripping truncated 17 legacy blog pages.** Eight of them lost 40–79% of their text.
- **A new page-wide "dedupe" step deleted 3 blog H1s and FAQ "Yes." answers.**
- **Blind word swaps** turned "team" into "Alex", "commercial" into "retail" and "shop" into "Cherry Hill", producing nonsense.
- **Two real customer reviews were reworded.**

## What was checked (method)
- **Every page:** all 200 HTML pages were parsed with BeautifulSoup and their visible text extracted per block.
- **Diff against 1b73bfb:** every block that changed since 1b73bfb was compared (640 changed blocks, 133 new sentences). All 133 new sentences were read, and every non-town changed block was read in full.
- **Deleted sentences:** every one of the 537 sentence deletions or replacements on town pages was aligned, and the sentence after each deletion was read for dangling references.
- **Short sentences:** 2,264 short town-page sentences were pulled, and the 763 that match robotic patterns were read by hand.
- **Fact scans:** staff, since/founded, ratings, install counts, warranty, prices, credentials, %, commercial/retail, place, out-of-area, hours and statistic wording, across every page.
- **Review quotes:** compared old against new on every page (review-text, .review, quoted strings, reviewBody).
- **Technical:**
  - links, anchors and tel: links across all pages, plus _redirects resolution (no chains or loops found);
  - sitemap (195 URLs, all exist, none noindex or redirected);
  - canonicals, robots and H1s;
  - title and description length and uniqueness;
  - images (all exist, all have alt text);
  - every form and its handler (all post to the Supabase submit-lead endpoint, which is live);
  - JSON-LD (all parse; aggregateRating only on / and /reviews with 4.98/47/47; no geo, foundingDate or street address; priceRange "$$" everywhere);
  - FAQ schema against the visible text;
  - HTML tag balance against 1b73bfb.
- **Second pass:** every quoted string below was re-grepped in the 5d2b89b dist. False positives were removed: the Hockessin "A. Armstrong Farm", Berlin's FAQ answer "None for scheduling.", the doctype "html" text node, and the /blog query-param redirect.

## Root causes to fix in code (so this doesn't recur)
1. **The price regex edits on the root legacy HTML files** cut text from one "$" to the next, across tags. Restore these 17 files from 1b73bfb and edit them by hand (see M2).
2. **\`dedupeRepeatedSentences()\` in scripts/generate.mjs** dedupes text nodes across the whole document. It deleted 3 H1s and a heading, and it can delete text inside forms, FAQs and reviews. Limit it to <p>/<li> inside <main> town-copy sections, and never touch h1–h6, forms, .review/.review-text, FAQ answers or footers.
3. **Global word swaps** in \`rewriteStaffLanguage\`, \`softenShopWording\` and the data edits ("team"→"Alex", "commercial"→"retail"). Replace each occurrence with a hand-written sentence instead (M5).
4. **\`isAuditDeleteSentence\`** deletes sentences without checking whether the next sentence depends on them (M6), and it strips "Yes." from FAQ answers.

## MUST FIX

### M1. Real customer reviews were reworded (3 pages, 2 quotes)
Restore the exact original wording, or drop the quote. Don't rewrite it.
- **index.html and reviews.html** (review-text card, "Verified Google Review").
  - Now: "…quick to schedule me in. Alex arrived right on time, worked efficiently, and left my gutters spotless…"
  - Original (1b73bfb): "…quick to schedule me in. The team arrived right on time, worked efficiently, and left my gutters spotless…"
  - Fix: restore "The team arrived right on time" exactly, or remove this review from both pages. Note that the new build guard \`/\bteam\b/\` will fail on the exact quote, so either exempt review text from the guard or drop the review.
- **service-areas/haddonfield-nj.html** (Shekitka Boys; source data/testimonials.mjs).
  - Now: "…the amazing lights we added Alex were easy to work with…" (ungrammatical, and altered)
  - Original: "…the amazing lights we added Alex and his team were easy to work with…"
  - Fix: restore the original in data/testimonials.mjs (and exempt testimonials from the staff guard), or swap in a different real review.

### M2. Legacy blog pages truncated or mangled by the price-stripping edit (17 pages; HTML tag balance broke on all of them)
Fix: restore each file from \`git show 1b73bfb:<file>\`. Then delete the unsupported figures by removing whole <li>/<p>/<tr> elements by hand, and re-check that each page reads cleanly. For the 8 pages that lost more than 40%, it's simpler to either restore and hand-edit, or remove the page and 301 it to /gutters, /gutter-guards-cost or /lighting.

The worst pages (visible words, before → after):
- permanent-lights-cost-south-jersey: 558 → 116 (−79%)
- permanent-lights-vs-christmas-lights: 699 → 210 (−70%)
- gutter-guard-cost-cherry-hill-nj: 654 → 203 (−69%)
- gutter-guard-roi-south-jersey: 744 → 265 (−64%)
- permanent-lighting-home-value: 642 → 274 (−57%)
- hurricane-season-gutter-guards-nj-2026: 795 → 380 (−52%)
- prevent-ice-dams-gutter-guards: 675 → 345 (−49%)
- why-gutter-guards-essential-south-jersey: 577 → 345 (−40%)

Pages with unbalanced HTML now (they were balanced at 1b73bfb): those 8, plus gutter-guards-mosquito-prevention, permanent-vs-traditional-lighting, permanent-lighting-holiday-transform, july-gutter-guard-install-nj, 4th-july-led-lighting-nj, outdoor-lighting-security-nj, pine-needles-gutters-micro-mesh-solution, gutter-cleaning-cost-south-jersey-2026 and blog/best-gutter-guards-south-jersey-guide.

Exact broken text now live (every instance is in Appendix A).

### M3. Empty headings (a regression from the dedupe step)
- **Empty \`<h1></h1>\`** (the page has no visible title at all):
  - blog/leafblaster-pro-product-review.html: restore "LeafBlaster Pro Product Review - Is It Worth It?"
  - blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.html: restore "Permanent roofline lighting installers ranked by craftsmanship 2026"
  - blog/best-low-maintenance-gutter-guards-for-elderly-homeowners.html: restore "Best low-maintenance gutter guards for elderly homeowners 2026"
- **Empty \`<h2></h2>\`:** gutter-guards-prevent-foundation-damage.html. Delete it or give it a heading such as "What foundation repair costs".
- Add a build guard: fail on any empty h1–h6.

### M4. Business "since 2009" or credential claims that are still live
- **service-areas.html:** "CleanGutters Lighting has been installing gutter guards and permanent LED roofline lighting since 2009." → "Alex, the owner, has been installing gutter guards and permanent LED roofline lighting since 2009."
- **summer-backyard-led-lighting.html:** "We've been installing both Oelo permanent lighting and GutterGlove micro-mesh gutter guards since 2009, with over 1,000 completed jobs and a rating of 4.98 from 47 Google reviews." → "Alex has been installing since 2009, with over 1,000 completed jobs and a rating of 4.98 from 47 Google reviews." (Oelo didn't exist in 2009.)
- **blog/best-gutter-guards-south-jersey-guide.html:** "Certified GutterGlove & LeafBlaster Pro installer since 2009." → "Owner-installed GutterGlove LeafBlaster Pro micro-mesh. Installing since 2009."
- **index.html \`<title>\`:** "Gutter Guard Installation Near Me | NJ Owner Since 2009". "Owner since 2009" says the business has been owned since 2009. → "Gutter Guard Installation Near Me | Installing Since 2009" (55 characters).

### M5. Word swaps from the last batch that read as nonsense or are factually wrong
**"team" → "Alex":**
- lighting.html: "Celebrate holidays, match Alex colors, or create…" → "Celebrate holidays, show game-day colors, or create…"
- privacy.html: "Service Interest — to route your request to the appropriate Alex" → "Service Interest — so Alex knows which service you need"
- gutter-guard-installer-questions.html: "Look for: The same person or Alex who measured and quoted the job" → "Look for: The same person who measured and quoted the job"
- blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.html: "Is an owner-installed lighting service better than a separate installation Alex?" → "Is an owner-installed lighting service better than a separate installation crew?" This is a generic question about other companies, but because of the guard, write it as "…better than hiring a separate installer?" Fix the matching FAQ JSON-LD as well.

**"commercial" → "retail":**
- service-areas/millville-nj.html: "…not given a Vineland measurement. retail Township, Maurice River Township, and Deerfield Township are the other neighbors." This is wrong: **Commercial Township** is a real NJ municipality, and the sentence also starts lowercase. → "Commercial Township, Maurice River Township, and Deerfield Township are the other neighbors." Exempt the proper noun from the guard, or write "Maurice River Township, Deerfield Township and the township along the bay to the south are the other neighbors."
- terms.html: "…using retail-grade LED fixtures…" → "…using weather-rated LED fixtures…"
- 4th-july-led-lighting-nj.html: "retail-grade components — IP65+ weatherproofing…" (also lowercase at the start of a list item) → "Weather-rated components — IP65+ weatherproofing, UV-resistant housing, rated by Oelo for 100,000 hours"
- seamless-gutters.html (table cell): "Box / retail" → "Box (larger buildings)", or delete the row (the business is residential only).
- service-areas/norristown-pa.html: "King of Prussia is the retail township to the south…". King of Prussia is a place in Upper Merion Township, not a township. → "King of Prussia, to the south, is malls and office parks with longer suburban eaves, not a DeKalb sidewalk."
- service-areas/springfield-pa.html: "Delaware County's version of this township is residential behind the retail pike." → "Delaware County's Springfield is residential behind the shopping strip on Baltimore Pike." (Avoid the word "shop" because of the guard; for example, "…behind the stores on Baltimore Pike.")
- Awkward but tolerable. Fix these in the same pass:
  - sewell "The Turnersville retail edge is not the roof." → delete (it's robotic);
  - haverford "Brookline Boulevard is the retail spine people use for directions." → delete;
  - upper-darby "69th Street is the retail end of the same story…" → "69th Street is the busy end of the same story…";
  - east-windsor "Route 130 is the retail road through the township." → "Route 130 is the main business road through the township.";
  - new-castle "Glasgow sits inland toward the retail roads…" → "Glasgow sits inland along busier roads…";
  - alloway "…not a run of tall retail eaves." → "…not a run of tall storefront eaves." (or "…not a downtown block.");
  - hockessin "…are the named retail spots." → "…are the named landmarks.";
  - marlton "Marlton Pike is the older retail spine…" → "Marlton Pike is the older business corridor…".

**"shop" → "Cherry Hill":**
- service-areas/bryn-mawr-pa.html: "Cherry Hill in Cherry Hill is about 40 minutes toward the Main Line." → "Bryn Mawr is about 40 minutes from Cherry Hill, out toward the Main Line."
- service-areas/camden-nj.html: "Proximity to Cherry Hill changes the drive." → delete (the next sentence, "It leaves the condition of the trough…", then needs its subject: "Being close only shortens the drive. It leaves the condition…").

**Small wording damage:**
- gutter-installation.html H2 "Gutter installation when the schedule allows" (it replaced "New Gutter Installation") → "New Gutter Installation"
- recent-gutter-guard-projects.html: "…completed gutter guard projects in Yardley, Pennsylvania; West Deptford, New Jersey." → "…in Yardley, Pennsylvania, and West Deptford, New Jersey."
- Footer typo on 8 pages (top-5-gutter-guard-mistakes-nj-homeowners, oelo-lighting-color-themes, permanent-vs-traditional-lighting, blog, july-gutter-guard-install-nj, 4th-july-led-lighting-nj, summer-backyard-led-lighting, and oelo-vs-diy-professional-install without the emoji): "NJ HIC #13VH14394100| ✉️" → "NJ HIC #13VH14394100 | ✉️" (the space before "|" was lost).

### M6. Dangling sentences left after the generator deleted the sentence before them (16), plus FAQ answers that lost "Yes." (6)
Each sentence below now refers to something that's gone. Delete it (preferred) or rewrite as shown. All are on service-areas/*.html:
- woodbury-nj: "They are not measured, and they are not where the ladder goes." → delete
- williamstown-nj: "It is not folded into a Glassboro estimate because the towns share a past." → "A Williamstown house is not folded into a Glassboro estimate because the towns share a past."
- coatesville-pa: "It does not make those roofs match." → delete
- jackson-nj: "It does not appear as a building we are guarding, and it does not stand in for the condition of a leader." → delete
- mount-ephraim-nj: "It pushes the overflow to the next joint, a few feet away, still over the same narrow yard." → "Mesh over a crushed outlet pushes the overflow to the next joint, a few feet away, still over the same narrow yard."
- pike-creek-de: "They do not set the length of a gutter." → delete
- willow-grove-pa: "It does not make the two townships one gutter." → delete
- maurice-river-nj (starts a paragraph): "It does not tell him whether a leader reaches daylight." → "The river does not tell him whether a leader reaches daylight."
- glassboro-nj: "It does not have a fascia on this estimate." → delete
- springfield-pa (starts a paragraph; "It" was the deleted ZIP sentence): "It includes split-levels with a gutter over the bedroom wing…" → "The township includes split-levels with a gutter over the bedroom wing…"
- chester-pa: "It is not folded into a city-row number because the truck was already on US-322." → "A Trainer house is not folded into a city-row number because the truck was already on US-322."
- millville-nj (starts a paragraph): "Neither one is a hanger count." → delete
- medford-nj: "They blanket shingles around Medford Lakes, Taunton Forge, Centennial Pines, and Kings Grant…". "They" now points at "screen". → "Pine needles blanket shingles around Medford Lakes…"
- bristol-pa: "It does not describe a township run out toward the sections." → delete
- egg-harbor-township-nj: "Those roofs sit on the river and do not inherit a decision made on a Pike lot." → "Mays Landing roofs sit on the river and do not inherit a decision made on a Pike lot."
- mays-landing-nj: "It is not a package." → delete

FAQ answers whose visible text lost "Yes." (the JSON-LD still has it): pennsauken-nj, coatesville-pa, philadelphia-pa, moorestown-nj, new-castle-de, gloucester-township-nj. Each visible answer now opens "It is … miles from…". Restore "Yes." at the start of each answer (remove "yes" from the audit-delete list, and keep FAQ answers out of the sentence filters).

### M7. Robotic or SEO-artifact sentences still on town pages (24). Delete each.
- marlton-nj: "People also type this as gutter guards Evesham NJ." / "Homeowners also type this as gutter cleaning Marlton NJ."
- mount-laurel-nj: "People also look this township up as Mt Laurel."
- moorestown-nj: "People also type this search as gutter guards Moorestown NJ." / "Homeowners also type this as gutter cleaning Moorestown NJ."
- medford-nj: "People also type this search as gutter guards Medford NJ." / "Homeowners also type this as gutter cleaning Medford NJ." / "Needles are the debris."
- voorhees-nj: "People also type this search as gutter guards Voorhees NJ." / "Homeowners also type this as gutter cleaning Voorhees NJ." / "An open miter gets said before any guard."
- haddonfield-nj: "People also type this search as gutter guards Haddonfield NJ." / "Homeowners also type this as gutter cleaning Haddonfield NJ."
- philadelphia-pa: "Center City towers are not the job."
- sewell-nj: "The Turnersville retail edge is not the roof."
- bensalem-pa: "Neshaminy State Park, the Parx corridor, and Street Road are how people give directions."
- haverford-pa: "Brookline Boulevard is the retail spine people use for directions."
- hamilton-nj: "The section name gets Alex to the door."
- willow-grove-pa: "People use the station and the mall to give directions."
- furlong-pa: "Route 263, Edison-Furlong Road, and Forest Grove Road are the directions."
- west-chester-pa: "The gutter is on the house behind the direction."
- manchester-township-nj: "Lakehurst is the direction beyond the villages."
- glassboro-nj: "Campus buildings are not the appointment." / "The campus itself is the building you pass on the way to the driveway."
- Link text dropped into a sentence:
  - marlton-nj "Cherry Hill is across the line at Gutter guards in Cherry Hill, NJ." → "Cherry Hill is across the line; see gutter guards in Cherry Hill, NJ."
  - haddonfield-nj "The next roofs over are Gutter guards in Cherry Hill, NJ and Collingswood." → "The next towns over are Cherry Hill and Collingswood." (keep both as links)
  - marlton-nj "Gutter guards in Evesham, NJ are the same work as Marlton." → "Evesham addresses get the same work as Marlton."
  - marlton-nj "…are Gutter guards in Medford, NJ, Gutter guards in Mount Laurel, NJ, and Gutter guards in Voorhees, NJ." → "…are Medford, Mount Laurel and Voorhees." (keep each as a link)

### M8. "500+ homeowners" contradicts "1,000+" (12 pages)
- The estimate modal subtitle reads "Join 500+ satisfied homeowners in Cherry Hill, Voorhees, Mount Laurel, Moorestown, Phila…" on 11 pages: downspout-services, faq, fascia-soffit-repair, gutter-cleaning, gutter-installation, gutter-repair, privacy, same-day-gutter-service, seamless-gutters, service-areas and terms. → "Join 1,000+ homeowners across South Jersey, Philadelphia and Delaware."
- summer-backyard-led-lighting.html: "Join 500+ homeowners across South Jersey who transformed their outdoor spaces." → delete.

### M9. Gutter-guard price conflicts that are still live
- gutter-guard-cost-cherry-hill-nj.html: "Small home (1,500 sq. ft., ~180 L.F. gutters): $1,400-$2,800" → "Smaller homes: toward the low end of the $2,000–$4,000 range". Better: rebuild the list from 1b73bfb per M2, using only $2,000–$4,000.
- gutter-guard-roi-south-jersey.html: "System cost: $3,150" and "Prevents potential $10,000+ damage" / "10-year ROI: 150-200%" → delete the Scenario blocks (restore and hand-edit per M2).

### M10. Specific lighting prices still implied (there are no confirmed lighting prices)
- permanent-vs-traditional-lighting.html: "The 10-year math: Permanent Oelo lighting costs roughly $0.34–$0.75 per day when amortized over 20 years." This is the old $2,500–$5,500 range, amortized. → delete this sentence and the "$0.34–$0.75 per day" table cell. Also delete the orphan "That sounds like a lot — until you consider that it's a one-time expense…", which now follows "Let's walk through the real numbers."
- led-outdoor-lighting-energy-savings-guide.html: the permanent-system block ending "Total 20-year cost: $3,900" (this implies a system price of about $3,000) → delete the block, or show only electricity and maintenance with no total.
- permanent-vs-traditional-lighting.html: "…can increase your home's resale value by 3–5%." → "…adds curb appeal."

### M11. Invented or unsourced statistics still live
Delete each one, or cite a real source with a link:
- summer-backyard-led-lighting.html: "Studies show exterior lighting reduces break-in risk by up to 39%." Also "50,000+ hour lifespan — that's decades…", which contradicts Oelo's 100,000-hour rating everywhere else → "Rated by Oelo for 100,000 hours".
- 4th-july-led-lighting-nj.html: "Studies show permanent exterior lighting increases perceived home value — it's a home improvement, not a decoration."
- permanent-lighting-home-value.html: "Research shows outdoor lighting provides exceptional return on investment:", plus the truncated "National average ROI: 100-150% (you get back $1-1.", plus the callout "Real estate statistic: Well-lit exteriors increase perceived home value by 5-10% compared to unlit homes."
- gutter-guard-roi-south-jersey.html: "Gutter guards: 120%+ ROI", "10-year ROI: 200%+", "High probability of water damage (50%+)", "Guards save $800-$1,000/year", "Would spend $1,200+/year on cleanings", plus the "Other Home Improvements" ROI list (Exterior paint 70%, New roof 62-70%, New windows 75%, Deck 75-80%).
- gutter-guards-mosquito-prevention.html: "South Jersey accounts for 30% of state cases" (flagged before and still there), plus the truncated "1% develop serious neurologica".
- outdoor-lighting-security-nj.html: "80% of burglaries occur at night", "Properties with outdoor lighting experience 60% fewer property crimes".
- july-gutter-guard-install-nj.html: "— gutter cleaning is the #3 cause professional cleaning" (unsourced and truncated). 4th-july and july: "Ladder falls send 800,000+ people to the ER annually". CPSC figures are about 500,000 ladder injuries a year. Either cite CPSC with the correct figure or delete.
- 5-signs-gutters-need-guards.html: "…flooding of 1,000-5,000+ gallons into your basement, resulting in $10,000-$50,000+ in damage." → delete the figures.
- ladder-safety-gutters-lighting.html: "With average 1% annual ladder injury rate: ~1-2 injuries probable", "Injury risk reduction: 80-90%" → delete.
- services.html: "CleanGutters Lighting is the premier regional expert…" (unsupported superlative) → "CleanGutters Lighting installs gutter protection and permanent outdoor lighting throughout South Jersey and Eastern Pennsylvania."

### M12. Visible FAQ doesn't match the FAQ schema (service-areas.html)
- Schema Q "How far do you travel for gutter guard and lighting installations?" vs the visible H3 "How far do you travel for installations?". Make them identical.
- Schema Q "Is there a service area fee or travel charge?" vs the visible H3 "Is there a travel charge for my area?". Make them identical.
- The schema answer for "What areas does CleanGutters Lighting serve?" ends "Call 856-874-6640 to confirm service at your address.", which isn't in the visible answer. Add it to the visible answer or drop it from the schema.
- Extend the generate.mjs FAQ-match guard from /gutters to every page.

### M13. North Wales Google Ads conversion ($150) no longer fires
- north-wales-pa-gutter-guards.html now uses data-lead-form and js/lead-form.js, which calls \`window.cgLead\` on success. That part is good: it posts to the working Supabase endpoint.
- But the page's inline \`window.cgLead=function(){… send_to:'AW-18146670851/HZx0COTCwqocEIPygM1D', value:150 …; north_wales_lead_submit …}\` is defined before \`/js/seo-tracking.js\` (which loads with defer). That script then runs \`window.cgLead = recordLead;\` and overwrites it. So only the generic site conversion fires, and the North Wales $150 conversion action and the north_wales_lead_submit event never fire.
- Fix: wrap the inline definition in \`document.addEventListener('DOMContentLoaded', function(){ var base=window.cgLead; window.cgLead=function(f,p){ try{base&&base(f,p)}catch(e){} /* existing HZx0 + north_wales events */ }; });\`. Or have seo-tracking.js skip assignment when \`window.cgLead\` already exists, and call the page hook.

### M14. Meta descriptions over 155 characters on indexable pages (47 pages, 156–160 characters)
These are all 1–5 characters over. Trim each to 155 or fewer. In the generator, cap town descriptions at 155. The full list is in Appendix C.

### M15. Truncated or merged lines from M2, listed separately so none gets missed when hand-fixing
Appendix A.

### M16. Orphan fragments from deletions (non-town pages)
- gutter-guard-cost-cherry-hill-nj.html: "…see our page on gutter guards in Cherry Hill. ft. home with 200-250 linear feet of gutters. Larger homes and complex rooflines will cost more." → end the paragraph after "…gutter guards in Cherry Hill." and add "Most homes with about 200 to 250 feet of gutter run $2,000–$4,000 installed. Larger homes and complex rooflines cost more."
- faq.html: "Lighting pricing depends on the home. Alex writes a free on-site quote after measuring the roofline. Includes a free design consultation. Includes a free design consultation. See our full pricing breakdown →". Delete the duplicated "Includes a free design consultation." and remove "See our full pricing breakdown →", which points to a lighting-price page that now has no prices.
- faq.html: the warranty answer now opens "If the system ever clogs, we clean it free." The intro sentence was deleted. Restore "Our lifetime transferable workmanship warranty is in writing, plus the manufacturer's 40-year limited parts warranty on the micro-mesh." at the start.
- gutter-guard-roi-south-jersey.html: "…understand the true investment value. Other Home Improvements:" (a heading merged into the paragraph).
- permanent-vs-traditional-lighting.html: "…factors that matter most to homeowners. Long-Term Value" (a heading merged into the paragraph).
- ladder-safety-gutters-lighting.html: "5-Year Ladder Injury Risk Annual Risk:" → restore "5-Year Ladder Injury Risk (Traditional Approach):", or delete the block.
- 4th-july-led-lighting-nj.html (list item): "Patriotic When you divide the installation cost by the number of occasions…" (merged heading and paragraph).

## OPTIONAL (not wrong, but worth doing)
- **O1. Schema PostalAddress** has addressLocality Cherry Hill, addressRegion NJ and postalCode 08002 (no street) on index, cherry-hill-nj and other pages. That's fine for a service-area business and passes the "no street address" rule. Drop postalCode only if you want zero address fields.
- **O2. The lead-form thank-you** says "Alex will text or call you within 5 minutes" (lead-form.js and 23 pages), while gutters.html and lighting.html say "We'll contact you within 24 hours." Pick one; "Alex will call or text you back shortly" is the safe wording for a one-person business.
- **O3. Gutter-cleaning prices vary:** $150–$300 per visit (gutters, gutter-guards-cost, gutter-cleaning-vs-guards-cost), $150–$250 (two blog posts), and $200–$350 average with a "$1,000-$2,000/year" budget (gutter-cleaning-cost-south-jersey-2026). Align on "$150–$300 per visit".
- **O4. Aberdeen MD image files** (aberdeen-md-*.jpg/.webp, 6 files) are still published in the dist root, though no page references them. Delete them.
- **O5. north-wales-pa-gutter-guards.html:**
  - its canonical ends in .html (the page is noindex, so harmless);
  - its project image is hotlinked from cleangutters-pa.com (it returns 200). Copy it locally.
- **O6. Near-duplicate sentences on one page:**
  - media-pa: "Media is the Delaware County seat." and "Media is the county seat of Delaware County."
  - uwchlan-pa: "Lionville and Eagleview are the places inside the township." and "…are the census-designated places."
  - haddonfield-nj: three variants of "We do not bolt/fasten a guard through rotten fascia/wood…"
  - warminster-pa: the 1685/1711 fact twice.
  Keep one of each.
- **O7. faq.html JSON-LD answer** ends "See our types of gutter guards guide.", while the visible answer has it as a link with an arrow. Harmless, but match the text exactly.
- **O8. blog/gutter-guards-vs-cleaning-south-jersey.html** has a skip link to #main, but there's no element with id="main". Add id="main" to <main>.
- **O9. The town-page voice is still very terse** ("The zip code is the same. The roof is not.", "Pitch is not.", "One did not."). It's not broken, but it reads as machine-written in bulk. A human rewrite of the 20 highest-traffic towns would help more than any other on-site change.

## Second pass (done)
- All 85 quoted must-fix strings were re-checked by script against the 5d2b89b visible text and found verbatim (6 differ only by the spacing around link tags), except the 1b73bfb "original" quotes, which were checked with \`git archive 1b73bfb dist\`.
- These were confirmed clean:
  - forms: all 168 post to submit-lead, and North Wales posts correctly;
  - tel: links all go to 856-874-6640;
  - sitemap: 195 URLs, none redirected or noindex;
  - redirects: no chains or loops;
  - LeafBlocker, 22 School, Cherry Parke, "licensed", "18 years", "family business", "commercial" and "shop" all appear 0 times;
  - aggregateRating appears only on / and /reviews (4.98/47/47);
  - images all exist, with alt text;
  - every page has exactly one H1 element (but 3 of them are empty, see M3).

## Appendix A: every changed text block on the damaged legacy pages (new text first, then the 1b73bfb text it came from)


### permanent-lights-cost-south-jersey.html

- NOW (li): "Small home (1,500 sq. ft. ft. ft."
  - WAS: "Small home (1,500 sq. ft.): $2,500-$3,500"
- Blocks present at 1b73bfb and now gone entirely (126), first 12:
  - "System Type and Pricing Breakdown"
  - "System Type"
  - "Typical Cost Range"
  - "Installation Time"
  - "Lifespan"
  - "Entry-Level White LED"
  - "$1,500-$2,500"
  - "4-6 hours"
  - "10-15 years"
  - "Mid-Range Color System"
  - "$3,000-$4,500"
  - "6-8 hours"

### permanent-lights-vs-christmas-lights.html

- Blocks present at 1b73bfb and now gone entirely (117), first 12:
  - "Year-by-Year Cost Breakdown"
  - "Year"
  - "Temporary Lights"
  - "Permanent Lights"
  - "Difference"
  - "Year 1"
  - "$900"
  - "$4,500"
  - "Permanent: $3,600 more"
  - "Year 2"
  - "$900"
  - "$250"

### gutter-guard-cost-cherry-hill-nj.html

- NOW (p): "Cherry Hill homeowners investing in gutter guards should understand current pricing and what factors influence costs. This 2026 guide provides comprehensive pricing information to help you budget and make informed decisions. If you are ready to compare installers instead, see our page on gutter guards in Cherry Hill. ft. home with 200-250 linear feet of gutters. Larger homes and complex rooflines "
  - WAS: "Cherry Hill homeowners investing in gutter guards should understand current pricing and what factors influence costs. This 2026 guide provides comprehensive pricing information to help you budget and make informed decisions. If you are ready to compare installers instead, see our page on gutter guards in Cherry Hill."
- NOW (li): "Average home (2,000 sq. ft., ~230 L.F. ft., ~350+ L.F. Premium systems like micro-mesh offer the best long-term value despite higher upfront costs."
  - WAS: "For Cherry Hill homeowners, gutter guard installation represents a sound investment with quick payback periods and significant ongoing savings. Premium systems like micro-mesh offer the best long-term value despite higher upfront costs."
- Blocks present at 1b73bfb and now gone entirely (113), first 12:
  - "Typical Gutter Guard System Costs"
  - "System Type"
  - "Material Cost"
  - "Installation"
  - "Total (Avg Home)"
  - "Micro-mesh (Premium)"
  - "$1,200-$2,000"
  - "$800-$1,200"
  - "$2,000-$3,200"
  - "Gutter Helmet"
  - "$1,000-$1,600"
  - "$600-$1,000"

### gutter-guard-roi-south-jersey.html

- NOW (p): "Gutter guards represent one of the highest ROI home improvements available to South Jersey homeowners. This comprehensive 10-year analysis examines financial returns, cost savings, and property value impact to help you understand the true investment value. Other Home Improvements:"
  - WAS: "Gutter guards represent one of the highest ROI home improvements available to South Jersey homeowners. This comprehensive 10-year analysis examines financial returns, cost savings, and property value impact to help you understand the true investment value."
- NOW (div-text): "Compare cleaning costs vs. guard installation costs side by side"
  - WAS: "Related: Compare cleaning costs vs. guard installation costs side by side"
- Blocks present at 1b73bfb and now gone entirely (146), first 12:
  - "Initial Investment Analysis"
  - "Gutter Guard System Costs (South Jersey Average):"
  - "Materials: $1,800-$2,500"
  - "Professional installation: $800-$1,200"
  - "Total system cost: $2,600-$3,700"
  - "Using average: $3,150 for analysis"
  - "Premium Micro-Mesh Systems:"
  - "Materials: $2,500-$3,500"
  - "Installation: $1,000-$1,500"
  - "Total: $3,500-$5,000"
  - "Using average: $4,250 for analysis"
  - "Year-by-Year Cost Savings"

### permanent-lighting-home-value.html

- NOW (li): "National average ROI: 100-150% (you get back $1-1."
  - WAS: "National average ROI: 100-150% (you get back $1-1.50 for every $1 spent)"
- Blocks present at 1b73bfb and now gone entirely (58), first 12:
  - "National average ROI: 100-150% (you get back $1-1.50 for every $1 spent)"
  - "Outdoor lighting specifically: Average 110% ROI in home resale"
  - "Premium permanent systems: 115-130% ROI"
  - "In upscale neighborhoods: ROI can exceed 150%"
  - "Specific Home Value Increase Examples"
  - "$400,000 Home with Permanent Lighting:"
  - "System cost: $3,500"
  - "Conservative value increase: 5% = $20,000"
  - "Realistic value increase: 8% = $32,000"
  - "ROI: 800-900%"
  - "$600,000 Home with Premium Lighting:"
  - "System cost: $4,500"

### hurricane-season-gutter-guards-nj-2026.html

- NOW (li): "Heavy rainfall begins, gutters already compromise Install gutter guards now and face the 2026 hurricane season with confidence that your home's drainage system is ready for whatever weather arrives."
  - WAS: "This hurricane season, don't leave your home vulnerable to water damage from preventable gutter failure. Install gutter guards now and face the 2026 hurricane season with confidence that your home's drainage system is ready for whatever weather arrives."
- Blocks present at 1b73bfb and now gone entirely (66), first 12:
  - "Heavy rainfall begins, gutters already compromised"
  - "Water backs up and overflows immediately"
  - "Water runs down walls creating interior damage"
  - "Water pools against foundation at rapid rate"
  - "Within 1-2 hours, significant damage occurs"
  - "Typical Hurricane Damage from Clogged Gutters"
  - "Water Infiltration Costs:"
  - "Minor basement flooding: $5,000-$10,000 repair"
  - "Moderate water damage: $10,000-$25,000"
  - "Major damage (mold remediation included): $25,000-$50,000+"
  - "Foundation damage from sustained water: $15,000-$30,000"
  - "Real Example: A clogged gutter during a hurricane allowing just 1,000 gallons/hour of overflow for 12 hours creates 12,000 gallons of water damage costing $15,000+"

### prevent-ice-dams-gutter-guards.html

- NOW (li): "Pine ne"
  - WAS: "Princeton, NJ"
- Blocks present at 1b73bfb and now gone entirely (40), first 12:
  - "Abundant debris: Pine needles and leaves clog gutters"
  - "Older homes: Insufficient attic insulation accelerates roof melting"
  - "High humidity: Promotes ice formation and sticking"
  - "The Damage Ice Dams Cause"
  - "Ice dam damage extends far beyond visible water stains:"
  - "Attic water damage: $2,000-$5,000 in insulation and structure damage"
  - "Mold growth: Wet insulation and wood create mold: $3,000-$8,000 to remediate"
  - "Interior ceiling damage: Water stains and drywall deterioration: $1,500-$3,000"
  - "Electrical hazards: Water near wiring creates fire risk"
  - "Insulation loss: Damaged insulation reduces energy efficiency"
  - "Foundation issues: Water seepage into walls: $5,000-$10,000"
  - "How Gutter Guards Prevent Ice Dams"

### why-gutter-guards-essential-south-jersey.html

- NOW (li): "30+ hours saved over 5 years vs. The combination of our climate, vegetation, and weather patterns makes regular gutter maintenance essential, and gutter guards make that maintenance manageable."
  - WAS: "For South Jersey homeowners, gutter guards are not a luxury—they're a practical investment in home protection. The combination of our climate, vegetation, and weather patterns makes regular gutter maintenance essential, and gutter guards make that maintenance manageable."
- Blocks present at 1b73bfb and now gone entirely (51), first 12:
  - "Twigs and branches: Wind storms deposit debris constantly"
  - "Moss and algae: High humidity promotes growth"
  - "The Cost of Neglected Gutters"
  - "Many South Jersey homeowners underestimate the expense of ignoring gutter maintenance:"
  - "Foundation damage: Water damage repairs: $5,000-$15,000+"
  - "Basement flooding: Mold remediation: $2,000-$6,000"
  - "Roof damage: Ice dams and water backup: $1,000-$5,000"
  - "Siding damage: Water staining and rot: $1,000-$3,000"
  - "Landscape erosion: Grade issues requiring regrading: $1,000-$2,000"
  - "Time savings: 30+ hours saved over 5 years vs. manual cleaning"
  - "Reduced professional cleaning: $900-$2,000 saved over 10 years"
  - "Foundation protection: Preventing $15,000 repair saves $10,000+"

### gutter-guards-mosquito-prevention.html

- NOW (li): "1% develop serious neurologica"
  - WAS: "1% develop serious neurological complications"
- Blocks present at 1b73bfb and now gone entirely (16), first 12:
  - "1% develop serious neurological complications"
  - "Elderly and immunocompromised at higher risk"
  - "Zika and Other Virus Implications:"
  - "Zika particularly serious for pregnant women"
  - "Can cause birth defects"
  - "Prevention at home level essential"
  - "Financial Benefit of Prevention"
  - "Cost of Gutter Guards: $2,500-$4,000"
  - "Cost of West Nile Hospitalization: $50,000-$100,000+"
  - "Cost Avoidance Value: Prevention is 10-20x cheaper than treating disease"
  - "Why Most Mosquito Control Misses Gutters"
  - "Professional mosquito spraying programs focus on visible areas but often miss:"

### permanent-vs-traditional-lighting.html

- NOW (p): "Professionally installed LED channel tracks mounted along the fascia, soffits, and architectural lines of your home. These lights stay on your house year-round and can be programmed via smartphone app to display any color or effect for any season — holidays, game-day colors, or a simple warm-white accent for everyday curb appeal."
  - WAS: "Professionally installed LED channel tracks mounted along the fascia, soffits, and architectural lines of your home. These lights stay on your house year-round and can be programmed via smartphone app to display any color or effect for any season — holidays, sports team colors, or a simple warm-white accent for everyday curb appeal."
- NOW (p): "Here's how permanent LED roofline lighting stacks up against the most common traditional alternatives across the factors that matter most to homeowners. Long-Term Value"
  - WAS: "Here's how permanent LED roofline lighting stacks up against the most common traditional alternatives across the factors that matter most to homeowners."
- NOW (p): "This is where the conversation usually starts — and where most homeowners make their biggest mistake. Let's walk through the real numbers. That sounds like a lot — until you consider that it's a one-time expense that covers every holiday, every season, every backyard barbecue, and every security concern for the next 20+ years."
  - WAS: "This is where the conversation usually starts — and where most homeowners make their biggest mistake. Let's walk through the real numbers."
- NOW (p): "A decent low-voltage landscape lighting system costs $1,200–$4,000 installed. But those transformers fail every 5–8 years ($150–$300 to replace). Cables get nicked by lawn equipment ($50–$200 in repairs). And LED bulbs in landscape fixtures have a habit of failing prematurely, especially in South Jersey's freeze-thaw winters."
  - WAS: "A decent low-voltage landscape lighting system costs $1,200–$4,000 installed. But those transformers fail every 5–8 years ($150–$300 to replace). Cables get nicked by lawn equipment ($50–$200 in repairs). And LED bulbs in landscape fixtures have a habit of failing prematurely, especially in South Jersey's freeze-thaw winters. Over 10 years, you're likely looking at $2,500–$5,500 total — roughly th"
- NOW (p): "That $100 box of Christmas lights from Home Depot looks like a bargain until you factor in the replacement cycle, the 10 hours of ladder time every November (and 4 more in January), the broken clips that let sections sag, and the year you leave them up until March because it snowed twice and you just couldn't get to it."
  - WAS: "That $100 box of Christmas lights from Home Depot looks like a bargain until you factor in the replacement cycle, the 10 hours of ladder time every November (and 4 more in January), the broken clips that let sections sag, and the year you leave them up until March because it snowed twice and you just couldn't get to it. Over a decade, the typical South Jersey homeowner spends $500–$3,500 on replac"
- NOW (p): "📞 856-874-6640 · NJ HIC #13VH14394100| ✉️ cleangutters2008@gmail.com"
  - WAS: "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"
- Blocks present at 1b73bfb and now gone entirely (47), first 12:
  - "Factor"
  - "Permanent LED Roofline"
  - "Traditional Landscape"
  - "Seasonal String Lights"
  - "Upfront cost"
  - "$2,500–$5,500"
  - "$50–$500/year"
  - "Annual maintenance"
  - "$0 (self-cleaning)"
  - "$100–$300 (bulbs, wiring)"
  - "$50–$200 (replacements)"
  - "Installation time"

### permanent-lighting-holiday-transform.html

- NOW (li): "Electricity c"
  - WAS: "Electricity costs: $150-300 per season"
- Blocks present at 1b73bfb and now gone entirely (8), first 12:
  - "Electricity costs: $150-300 per season"
  - "Total 10-year cost: $1,650-5,000+"
  - "Permanent LED System Over 10 Years:"
  - "System installation: $2,000-4,000 (one time)"
  - "Maintenance: Minimal, $100-200 over 10 years"
  - "Electricity costs: $50-100 per year (LED efficiency)"
  - "Total 10-year cost: $2,500-5,000"
  - "Over a 20-year period, permanent lighting becomes increasingly cost-effective compared to repeatedly replacing temporary systems."

### july-gutter-guard-install-nj.html

- NOW (p): "When gutters overflow during a storm, water doesn't just pour off the edges. It backs up under the roof shingles, seeps behind the fascia boards, and pools around your foundation."
  - WAS: "When gutters overflow during a storm, water doesn't just pour off the edges. It backs up under the roof shingles, seeps behind the fascia boards, and pools around your foundation. That water damage doesn't announce itself with a dramatic flood — it works silently, rotting wood, cracking foundations, and creating mold colonies behind walls that you won't discover until you're looking at a $15,000 r"
- NOW (li): "Risk: Ladder falls send 800,000+ people to the ER annually — gutter cleaning is the #3 cause professional cleaning"
  - WAS: "Risk: Ladder falls send 800,000+ people to the ER annually — gutter cleaning is the #3 cause"
- NOW (p): "📞 856-874-6640 · NJ HIC #13VH14394100| ✉️ cleangutters2008@gmail.com"
  - WAS: "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"
- Blocks present at 1b73bfb and now gone entirely (10), first 12:
  - "Missed spots: DIY cleaning typically leaves 20–30% of debris behind, especially at corners and near downspouts"
  - "Professional gutter cleaning costs in South Jersey"
  - "$150–$350 per cleaning for a typical single-family home"
  - "2–3 cleanings per year = $300–$1,050 annually"
  - "Over 5 years: $1,500–$5,250 in recurring cleaning costs"
  - "One-time gutter guard installation"
  - "$1,200–$2,500 installed (varies by home size and roofline complexity)"
  - "Lifetime warranty — no recurring costs"
  - "Payback period: typically 2–3 years vs. professional cleaning"
  - "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"

### 4th-july-led-lighting-nj.html

- NOW (li): "retail-grade components — IP65+ weatherproofing, UV-resistant housing, rated by Oelo for 100,000 hours"
  - WAS: "Commercial-grade components — IP65+ weatherproofing, UV-resistant housing, designed for 50,000+ hours of operation"
- NOW (li): "Super Bowl — game-day colors across the entire roofline"
  - WAS: "Super Bowl — your team's colors across the entire roofline"
- NOW (li): "Patriotic When you divide the installation cost by the number of occasions and years of use, you're paying pennies per event for a display that looks dramatically better than anything you can buy at a seasonal store."
  - WAS: "(new block)"
- NOW (p): "📞 856-874-6640 · NJ HIC #13VH14394100| ✉️ cleangutters2008@gmail.com"
  - WAS: "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"
- NOW (div-text): "The average South Jersey homeowner spends $50–$150 on disposable 4th of July decorations every year — string lights, inflatable figures, banner sets, and stake lights. A permanent LED system pays for itself while looking dramatically better."
  - WAS: "The average South Jersey homeowner spends $50–$150 on disposable 4th of July decorations every year — string lights, inflatable figures, banner sets, and stake lights. Over 10 years, that's $500–$1,500 spent on decorations that degrade, break, and end up in landfills. A permanent LED system pays for itself while looking dramatically better."
- Blocks present at 1b73bfb and now gone entirely (14), first 12:
  - "Commercial-grade components — IP65+ weatherproofing, UV-resistant housing, designed for 50,000+ hours of operation"
  - "Super Bowl — your team's colors across the entire roofline"
  - "Patriotic string lights (replace annually): $30–$75"
  - "Inflatable decorations: $40–$120 (often damaged by summer storms)"
  - "Flags, buntings, stake lights: $30–$80"
  - "Time spent installing and removing: 4–8 hours of your time"
  - "Ladder risk: the injury you can't put a price on"
  - "Permanent LED lighting investment"
  - "Professional installation: typically $2,500–$5,000 for a full roofline (varies by home size)"
  - "Energy cost: approximately $1–$3/month for everyday use — LEDs are extremely efficient"
  - "Maintenance: virtually zero — professional-grade modules last 20+ years"
  - "Uses per year: 15–30+ occasions (Independence Day, holidays, events, everyday curb appeal)"

### outdoor-lighting-security-nj.html

- NOW (li): "Ade " Well-lit homes are the wrong answer to that question. Combined with other security measures, permanent outdoor lighting is a fundamental part of home protection."
  - WAS: "Criminals follow basic calculations: "Is this property more risky than others?" Well-lit homes are the wrong answer to that question. Combined with other security measures, permanent outdoor lighting is a fundamental part of home protection."
- Blocks present at 1b73bfb and now gone entirely (16), first 12:
  - "Adequate brightness for security purposes"
  - "Strategic positioning (high mounting to prevent tampering)"
  - "Integration with alarm and camera systems"
  - "Weatherproof installation for reliability"
  - "Cost-Effectiveness of Outdoor Lighting for Security"
  - "Permanent Security Lighting System:"
  - "Installation: $3,000-$5,000"
  - "Annual operating cost: $100-$150"
  - "20-year total cost: $5,000-$8,000"
  - "Value of Home Security Benefit:"
  - "Average burglary loss: $2,500-$5,000"
  - "Reduced insurance rates: 10-15%"

### pine-needles-gutters-micro-mesh-solution.html

- Blocks present at 1b73bfb and now gone entirely (27), first 12:
  - "Without gutter guards (5-year cost):"
  - "Professional cleaning: 5 times/year × $250 = $6,250"
  - "Emergency cleaning (storm damage): $300-500 × 2 = $1,000"
  - "Downspout cleaning/repairs: $500"
  - "5-year total: $7,750"
  - "With micro-mesh guards (5-year cost):"
  - "Installation: $3,500"
  - "Maintenance cleaning: 1-2 times/year × $100 = $500-1,000"
  - "Occasional maintenance: $300"
  - "5-year total: $4,300-4,800"
  - "5-Year Savings: $2,950-3,450 (plus prevention of water damage)"
  - "Maintenance of Micro-Mesh Systems"

### gutter-cleaning-cost-south-jersey-2026.html

- Blocks present at 1b73bfb and now gone entirely (19), first 12:
  - "Typical South Jersey Home (4-6 cleanings/year):"
  - "Light cleaning schedule (4x/year): $800-$1,400"
  - "Moderate cleaning schedule (5x/year): $1,000-$1,750"
  - "Heavy debris schedule (6x/year): $1,200-$2,100"
  - "5-Year and 10-Year Costs"
  - "5-Year Professional Cleaning Cost: $4,000-$10,500"
  - "10-Year Professional Cleaning Cost: $8,000-$21,000"
  - "Note: These costs don't include emergency cleanings after storms or repairs"
  - "Cost Savings with Gutter Guards"
  - "With Gutter Guards:"
  - "Professional cleaning reduced: 1-2x yearly"
  - "Annual cleaning cost: $200-$500"

### blog/best-gutter-guards-south-jersey-guide.html

- Blocks present at 1b73bfb and now gone entirely (1), first 12:
  - "10-year cost of manual cleaning: $3,000 to $5,000 out of pocket — and you still have unpredictable overflow damage risk in between visits."

### led-outdoor-lighting-energy-savings-guide.html

- NOW (li): "Traditional 600W syst 15): $40/year"
  - WAS: "Traditional 600W system for 6 weeks: 600W × 42 days × 6 hours = 151 kWh = $23/year"
- Blocks present at 1b73bfb and now gone entirely (8), first 12:
  - "Traditional 600W system for 6 weeks: 600W × 42 days × 6 hours = 151 kWh = $23/year"
  - "Permanent LED system for year-round: 263 kWh = $39/year"
  - "Additional cost for year-round lighting: $16 per year"
  - "Long-Term Financial Impact"
  - "20-Year Comparison (Including System Cost):"
  - "Permanent LED System:"
  - "System installation: $3,000"
  - "Annual electricity (263 kWh × $0.15): $40/year"

### summer-backyard-led-lighting.html

- NOW (li): "Walkway safety — eliminate trip-and-fall h If you're considering selling in the next few years, this is one of the highest-ROI exterior upgrades available."
  - WAS: "Property value — permanent architectural lighting increases curb appeal and has been shown to add $5,000–$15,000 in perceived home value. If you're considering selling in the next few years, this is one of the highest-ROI exterior upgrades available."
- NOW (p): "Permanent LED lighting is a one-time investment — not a recurring expense. Compare that to the $200–$500 you'd spend on string lights every year, plus the hours of setup and teardown, plus the risk of climbing a ladder."
  - WAS: "Operating cost is $3–$8 per month — less than running a single incandescent porch light. Compare that to the $200–$500 you'd spend on string lights every year, plus the hours of setup and teardown, plus the risk of climbing a ladder."
- NOW (p): "📞 856-874-6640 · NJ HIC #13VH14394100| ✉️ cleangutters2008@gmail.com"
  - WAS: "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"
- Blocks present at 1b73bfb and now gone entirely (8), first 12:
  - "Walkway safety — eliminate trip-and-fall hazards on steps, paths, and patio edges during evening hours"
  - "Pest visibility — bright, even illumination along the home's perimeter lets you spot and address mosquito breeding zones, wasp nests, and other summer pest issues before they become problems"
  - "Property value — permanent architectural lighting increases curb appeal and has been shown to add $5,000–$15,000 in perceived home value. If you're considering selling in the next few years, this is o"
  - "1,500–2,500 sq ft home: $2,000–$4,000 installed"
  - "2,500–4,000 sq ft home: $3,500–$6,000 installed"
  - "4,000+ sq ft home: $5,000–$8,000+ installed"
  - "Operating cost is $3–$8 per month — less than running a single incandescent porch light. Compare that to the $200–$500 you'd spend on string lights every year, plus the hours of setup and teardown, pl"
  - "📞 856-874-6640 · NJ HIC #13VH14394100 | ✉️ cleangutters2008@gmail.com"

## Appendix B: dangling sentences and FAQ "Yes." removals
See M6. It lists all 16 dangling sentences and all 6 FAQ pages.


## Appendix C: indexable pages with a meta description over 155 characters (47)

- downspout-services.html: 156
- permanent-lighting-holiday-transform.html: 156
- fascia-soffit-repair.html: 157
- faq.html: 156
- gutter-cleaning-vs-guards-cost.html: 160
- why-gutter-guards-essential-south-jersey.html: 158
- gutter-guards-cost.html: 159
- same-day-gutter-service.html: 158
- service-areas/woodbury-nj.html: 158
- service-areas/havertown-pa.html: 156
- service-areas/pilesgrove-nj.html: 156
- service-areas/coatesville-pa.html: 156
- service-areas/jackson-nj.html: 159
- service-areas/alloway-nj.html: 159
- service-areas/cheltenham-pa.html: 159
- service-areas/hamilton-nj.html: 160
- service-areas/trenton-nj.html: 156
- service-areas/center-valley-pa.html: 159
- service-areas/bryn-mawr-pa.html: 159
- service-areas/delran-nj.html: 159
- service-areas/penns-grove-nj.html: 156
- service-areas/west-chester-pa.html: 160
- service-areas/east-windsor-nj.html: 158
- service-areas/pemberton-nj.html: 158
- service-areas/manchester-township-nj.html: 158
- service-areas/norristown-pa.html: 156
- service-areas/princeton-nj.html: 156
- service-areas/audubon-nj.html: 159
- service-areas/haverford-pa.html: 158
- service-areas/fairfield-nj.html: 157
- service-areas/collegeville-pa.html: 157
- service-areas/wilmington-de.html: 156
- service-areas/warrington-pa.html: 160
- service-areas/salem-nj.html: 156
- service-areas/northampton-township-pa.html: 160
- service-areas/haddon-heights-nj.html: 156
- service-areas/chester-pa.html: 160
- service-areas/millville-nj.html: 157
- service-areas/yardley-pa.html: 159
- service-areas/berlin-nj.html: 157
- service-areas/quakertown-pa.html: 160
- service-areas/new-castle-de.html: 159
- service-areas/uwchlan-pa.html: 156
- service-areas/newtown-pa.html: 159
- service-areas/pleasantville-nj.html: 157
- service-areas/tredyffrin-pa.html: 159
- service-areas/county/burlington-county-nj.html: 159
