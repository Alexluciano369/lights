# Final exhaustive audit: PR #23, commit 1b73bfb (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026 (America/New_York). Read-only: nothing was committed or pushed.

**Verdict: NOT ready to merge.** There are 18 must-fix groups. The appendices cover 244 junk sentences, 183 repeated sentences and 132 JSON lines.

## What was checked
- **Text:** the visible text of all 200 HTML pages in dist, extracted by script (1.89M characters, 15,866 unique sentences).
  - Every claim was checked by regex against the fact sheet: name, staff, years, since/founded, rating, review count, installs, warranty, price, licensed or certified, address, phone, commercial, distances and drive times.
  - The stated miles and minutes for all 133 town pages were computed against the town coordinates.
  - 1,424 short or suspicious town-page sentences were each read by me and also screened by a classifier.
  - Every sentence repeated across or within pages was reviewed.
- **Technical:** _redirects, sitemap, canonicals, noindex, viewport, H1 count, titles and meta, JSON-LD, img alt, tel: and mailto: links, # anchors, all 156 forms and their submit endpoints, the 2 JS files, the webmanifest, llms.txt, robots.txt, the *.outline.txt files, and all 175 /content/blog/*.json files.
- **Clean, no action needed:**
  - "LeafBlocker" appears 0 times anywhere.
  - Every tel: link goes to 856-874-6640.
  - All images have alt text.
  - Every page has 1 H1 and a viewport tag.
  - There's no street address or geo anywhere. "08002" appears only as the postal code inside the hidden-address footer line.
  - HIC wording uses "Registered"; "Licensed" appears nowhere.
  - The rating is consistently 4.98 from 47 Google reviews.
  - The warranty is consistently lifetime transferable workmanship plus 40-year limited parts.
  - The 133 town pages state straight-line miles within a few miles of the true distance, and the drive times are plausible.
  - llms.txt and the manifest are correct.
  - The intended /service-areas sentence about the Jersey Shore, Lancaster and the Lehigh Valley was not flagged.

## MUST FIX

### A. Broken or dead functionality

**M1. Dead "Get Free Estimate" buttons (11 pages).** These pages link to href="#contact", but nothing on the page has id="contact", so a click does nothing.
- Pages: privacy.html, terms.html, reviews.html, services.html, blog.html, top-5-gutter-guard-mistakes-nj-homeowners.html, oelo-lighting-color-themes.html, permanent-vs-traditional-lighting.html, july-gutter-guard-install-nj.html, 4th-july-led-lighting-nj.html, summer-backyard-led-lighting.html.
- That is 28 links in total, including the nav "Get Free Estimate", the "cta-primary" button, the yellow inline button and "Schedule yours here" on the July page.
- Fix: change every href="#contact" on these 11 pages to href="/#contact". Alternatively, add id="contact" to a quote form on each page.

**M2. The North Wales landing-page form can't be confirmed to work** (north-wales-pa-gutter-guards.html, the Google Ads page that fires a conversion worth $150).
- The form id="leadForm" posts to https://aautomated-gutterleads.agents.runlobster.com/hooks/leads.
- From the audit box, that host timed out or failed: curl reported "Send failure: Broken pipe", and the HTTP fetch timed out.
- Every other form on the site posts to https://cpbexrtitabqgrcfucbm.supabase.co/functions/v1/submit-lead, which is live (a GET returns 405 method_not_allowed, as expected).
- Fix: point the North Wales form at the same submit-lead endpoint the other 155 forms use, with the same JSON fields. Otherwise, submit one test lead and confirm it arrives before relying on this page.
- The same page also:
  - shows the phone as "(856) 874-6640" (everywhere else uses 856-874-6640);
  - has a canonical ending in .html;
  - offers "Claim My $250 Savings". Keep that only if the offer is real.

### B. Statements that are false against the facts

**M3. Wrong years of experience.** Installing since 2009 makes it 17 years in 2026, not 18.
- gutter-services.html: "18 years of experience and more than 1,000 homes served across New Jersey, Philadelphia and Southeastern Pennsylvania, and northern Delaware" → "Installing since 2009, with more than 1,000 homes served across New Jersey, Philadelphia and Southeastern Pennsylvania, and northern Delaware"
- gutter-services.html: "18 years of owner-operated gutter work across New Jersey, Philadelphia and Southeastern Pennsylvania, and northern Delaware." → "Owner-operated gutter work since 2009 across New Jersey, Philadelphia and Southeastern Pennsylvania, and northern Delaware."
- gutter-installation.html: "With 18 years of experience and more than 1,000 homes served, Alex measures and installs every job personally." → "Installing since 2009, with more than 1,000 homes served, Alex measures and installs every job personally."
- index.html: "15+ Years of Excellence" → "Installing Since 2009". This one contradicts the "18 years" lines above.

**M4. Lines that say the business (not Alex) has operated since 2009.** The LLC was formed in 2025, so "since 2009" has to belong to Alex.
- services.html: "Since 2009, we've been the trusted choice for homeowners and businesses seeking maintenance-free gutter solutions and cutting-edge LED roofline lighting systems." → "Alex has been installing gutter guards and permanent LED roofline lighting for South Jersey homeowners since 2009."
- service-areas.html: "CleanGutters Lighting has been installing gutter guards and permanent LED roofline lighting since 2009." → "Alex, the owner, has been installing gutter guards and permanent LED roofline lighting since 2009."
- gutters.html: "CleanGutters Lighting, based in Cherry Hill, NJ, has been installing since 2009." → "CleanGutters Lighting is based in Cherry Hill, NJ, and Alex has been installing since 2009."
- gutters.html: "CleanGutters Lighting is based in Cherry Hill, NJ, and has installed gutter guards across South Jersey, Eastern Pennsylvania and Delaware since 2009, with more than 1,000 installs." → "CleanGutters Lighting is based in Cherry Hill, NJ. Alex has installed gutter guards across South Jersey, Eastern Pennsylvania and Delaware since 2009, with more than 1,000 installs."
- blog/leafblaster-pro-product-review.html: "CleanGutters Lighting has installed GutterGlove systems since 2009 and has completed more than 1,000 installations." → "Alex, the owner, has installed GutterGlove systems since 2009 and has completed more than 1,000 installations."
- summer-backyard-led-lighting.html: "...since 2009, with over 1,000 completed jobs and a rating of 4.98 from 47 Google reviews." Make the subject of this sentence "Alex has been installing since 2009, ..." (the start of the sentence is in a link or bold span).
- downspout-services.html and seamless-gutters.html: "Free estimates since 2009." → "Free on-site estimates."
- downspout-services.html and fascia-soffit-repair.html: "Owner-operated since 2009, serving South Jersey, Eastern PA, and Delaware." → "Owner-installed since 2009, serving South Jersey, Eastern PA, and Delaware."
- fascia-soffit-repair.html and seamless-gutters.html: "Owner-operated since 2009." → "Owner-installed since 2009."
- same-day-gutter-service.html: "Owner-operated and local since 2009." → "Owner-installed since 2009." Also: "Owner-operated and local since 2009, we keep our schedule flexible..." → "Alex has installed locally since 2009 and keeps the schedule flexible..."
- index.html:
  - "Serving New Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware Since 2009" → "Owner-Installed Since 2009 in New Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware"
  - "1,000+ Installs Since 2009" can stay (it counts installs, not company age).
- oelo-lighting-color-themes.html: "Serving Cherry Hill, South Jersey, Eastern PA & Delaware since 2009." → "Owner-installed in Cherry Hill, South Jersey, Eastern PA & Delaware since 2009."

**M5. Certification claims that don't hold up.** Oelo did not exist in 2009, and there's no record of a certification.
- oelo-lighting-color-themes.html: "We're a certified Oelo installer serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware since 2009." → "We install Oelo permanent lighting across South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware."
- blog/best-gutter-guards-south-jersey-guide.html: "Certified GutterGlove & LeafBlaster Pro installer since 2009." → "Owner-installed GutterGlove LeafBlaster Pro micro-mesh. Installing since 2009."

**M6. "Family business".** index.html: "Owner-installed protection and lighting from a family business rooted in Cherry Hill, NJ." → "Owner-installed protection and lighting from Alex, based in Cherry Hill, NJ."

**M7. Commercial claims** (one installer, residential work).
- services.html: delete the "Commercial Solutions" card ("Large-scale gutter protection and architectural lighting for commercial properties and multi-unit buildings.").
- terms.html: "...to residential and commercial customers throughout..." → "...to residential customers throughout..."

**M8. Physical "shop" (23 town pages).** The business is a service-area business with the address hidden. "Shop" implies a storefront.
- Replace every "Cherry Hill shop", "the shop in Cherry Hill" and "our shop" with "Cherry Hill". For example: "Mount Laurel is about a 15-minute drive from our Cherry Hill shop." → "Mount Laurel is about a 15-minute drive from Cherry Hill."
- Pages: marlton, mount-laurel, alloway, levittown, doylestown, trenton, bryn-mawr, maple-shade, west-chester, bear, springfield, moorestown, chester, medford, newark, burlington, voorhees, new-castle, camden (2 lines), haddonfield, bristol, and county/camden-county-nj.
- In camden-nj, delete "Proximity to the shop changes the drive." In camden-county-nj, "Our shop is in Cherry Hill, so..." → "Alex is based in Cherry Hill, so..."

**M9. A project outside the 50-mile area: Aberdeen, Maryland.**
- gutters.html has the section "Recent Micro-Mesh Gutter Guard Installation in Aberdeen, Maryland".
- recent-gutter-guard-projects.html has "Recent Gutter Guard Projects in Yardley, West Deptford & Aberdeen", the Aberdeen, MD block and its image alts.
- Maryland is not in the service area, and this contradicts the 50-mile claim. Fix: delete the Aberdeen section from gutters.html. On the projects page, retitle to "Recent Gutter Guard Projects in Yardley & West Deptford" and delete the Aberdeen block and its images.

**M10. Unsupported or invented statistics** (these read as AI-written; delete them or replace with the sourced wording given):
- permanent-vs-traditional-lighting.html: "Yes (NAR: 3-5% exterior lighting ROI)" → "Can add curb appeal". No NAR figure supports this.
- permanent-lights-vs-christmas-lights.html:
  - "80% of buyers notice exterior lighting" → delete.
  - "Net 10-year cost: $0.50-$7,000" → delete (nonsense range).
  - "On $400,000 home: $4,000-$8,000 difference" → delete.
  - "Plus home value increase: $4,000-$8,000" → delete.
- gutter-guard-roi-south-jersey.html:
  - "50% of home buyers notice exterior condition" → delete.
  - "Gutter guards on $400,000 home: $2,000-$4,000 value increase" → delete.
  - "Gutter guards on $600,000 home: $3,000-$6,000 value increase" → delete.
- permanent-lighting-home-value.html: "Conservative value increase: 5% = $20,000", "Realistic value increase: 8% = $32,000" and "Value increase at 8%: $48,000" → delete all three. No source shows permanent lighting adds 5–8% to home value.
- permanent-lights-cost-south-jersey.html: "Home value appreciation: 1-2% = $4,000-$8,000", "Property value increase: 2-5% = $8,000-$20,000" and "Home value increase: 2-3% sustained = $8,000-$12,000" → delete.
- summer-backyard-led-lighting.html: "Property value — permanent architectural lighting increases curb appeal and has been shown to add $5,000–$15,000 in perceived home value." → "Property value — permanent architectural lighting improves curb appeal."
- gutter-guards-mosquito-prevention.html: "South Jersey accounts for 30% of state cases" and the "New Jersey 2025 Statistics:" block → delete, unless it's sourced to NJDOH with a link.
- summer-backyard-led-lighting.html: "Join 500+ homeowners across South Jersey who transformed their outdoor spaces." → delete. It conflicts with "1,000+ homes" everywhere else.

### C. Contradictions between pages

**M11. Gutter-guard price.** The standard is $2,000–$4,000 typical install. Fix each line below:
- faq.html: "Most homes in Cherry Hill and Camden County range from $1,500–$4,500 depending on home size, linear footage, and gutter condition." → "Most homes in Cherry Hill and Camden County with about 200 to 250 feet of gutter run $2,000–$4,000 installed, depending on footage and gutter condition."
- gutter-guards-mosquito-prevention.html: "Cost of Gutter Guards: $2,500-$4,000" → "Cost of Gutter Guards: about $2,000-$4,000 installed"
- gutter-guards-prevent-foundation-damage.html: "Initial cost: $2,500-$4,000" → "Initial cost: about $2,000-$4,000"
- gutter-guard-roi-south-jersey.html:
  - "Total: $3,500-$5,000" → "Total: about $2,000-$4,000"
  - "Using average: $4,250 for analysis" → "Using average: $3,000 for analysis"
  - "Premium System ($4,250 investment):", "Initial cost: $4,250" and "Total investment: $5,650": recalculate with $3,000, or delete the scenario block.
- gutter-cleaning-cost-south-jersey-2026.html: "The Math: Gutter guard investment ($3,000-$4,000) pays for itself..." → "The Math: Gutter guard investment (about $2,000-$4,000) pays for itself..."
- gutter-guard-cost-cherry-hill-nj.html:
  - "Premium (micro-mesh, GutterGlove, LeafFilter): $2,300-$4,000+" → "Micro-mesh (installed): about $2,000-$4,000"
  - "$2,600-$4,000" (table cell) → "$2,000-$4,000"
  - "Large home (3,500+ sq. ft., ~350+ L.F. gutters): $3,500-$6,000+". Keep it, but label it "larger than typical". This is OK only if it's clearly larger than typical. Optional.
  - "Best Mid-Range Value: Micro-mesh guards ($2,000-$3,200) - 10-15 year lifespan, low maintenance" → delete. It contradicts the 40-year limited parts warranty on the mesh.
  - "Best Premium Value: GutterGlove or LeafFilter ($2,600-$4,000) - 20+ year lifespan, lifetime warranties" → "Stainless micro-mesh (LeafBlaster Pro): about $2,000-$4,000 installed, 40-year limited parts warranty plus our lifetime transferable workmanship warranty"

**M12. Gutterglove warranty contradicts itself.**
- Most pages say "40-year limited parts warranty", and terms.html says it is "not a manufacturer's lifetime warranty".
- But: top-5-gutter-guard-mistakes-nj-homeowners.html: "Gutterglove offers a lifetime warranty on its stainless steel micro-mesh guards" → "Gutterglove's LeafBlaster Pro carries a 40-year limited parts warranty (10 years in coastal areas)."
- And: "Look for: Lifetime material warranty minimum" (gutter-guard-installer-questions.html) → "Look for: A long written manufacturer parts warranty plus a written workmanship warranty"

**M13. Lighting price ranges disagree on 7 pages:**
- faq "$3,000–$8,000"
- permanent-vs-traditional "$2,500 and $5,500"
- 4th-july "$2,500–$5,000"
- outdoor-lighting-security "Installation: $3,000-$5,000"
- permanent-lights-cost "Average home: $3,500-$4,500"
- summer-backyard "1,500–2,500 sq ft home: $2,000–$4,000"
- permanent-lighting-home-value "System cost: $4,500"

Fix: use one range everywhere, "most South Jersey homes run about $2,500–$5,500 for a full roofline". Change the faq line to "Most South Jersey homes run about $2,500–$5,500 depending on linear footage and installation complexity." and match the others.

**M14. LED life.** 4th-july-led-lighting-nj.html: "designed for 50,000+ hours of operation". Every other page says Oelo rates its LEDs at 100,000 hours. → "rated by Oelo for 100,000 hours".

**M15. Schema ratingCount mismatch on /reviews.** The JSON-LD has ratingCount 36 and reviewCount 47. Change ratingCount to 47.

### D. Repeated, junk and nonsensical copy

**M16. The same sentence repeated on one page** (183 instances on 128 pages). Examples:
- "It is about 10 miles from our Cherry Hill base, so Woodbury estimates are usually easy to fit in." appears twice on woodbury-nj.
- "It stops heavy oak leaves and the small seeds and flowers that pass through screens." appears twice on many pages.

Fix: delete the second copy. The full list is in Appendix B. Duplicated form-consent lines are excluded, because they belong to two separate forms.

**M17. Robotic or nonsensical sentences on town pages.** 244 are listed in Appendix A. They were found by rule and confirmed by reading every flagged line. This includes 15 exposed SEO keyword lines such as "Homeowners also type this as gutter cleaning Moorestown NJ." and "People also look this township up as Mt Laurel." Examples:
- "Zip code 08096 is the city."
- "The park orients a caller."
- "The Turnersville commercial edge is not the roof."
- "The section name gets Alex to the door."
- "They do not explain the hangers."
- "He does not quote the mill."
- "It is a place on the map."
- "Center City high-rises are not the job."

Fix: delete each listed sentence. The source data file is given next to each one in Appendix A. 85% of them come from data/copy-nj.mjs and data/copy-pa.mjs.

**M18. Raw blog JSON is public and contradicts the one-installer facts.**
- 87 of the 175 files in /content/blog/*.json contain crew, team, technician, staff, employee, workers, established, founded or in-business wording. Worst cases: a "2009 / CleanGutters Lighting founded" stat card (in best-ice-dam-prevention-products-for-gutters, best-the-gutter-guys-alternatives and cleangutters-lighting-vs-gemstone-lighting), plus "one crew handling lighting and gutters" and "one crew's availability". No page links to these files, but they return 200 to anyone, including AI crawlers. Appendix C has the per-file counts and the lines that refer to CleanGutters itself.
- Fix (preferred): stop publishing them. Add "/content/blog/* 404" in _redirects or exclude the folder from dist, because the HTML pages already carry the clean text.
- Alternative: regenerate the JSON through the same rewriteStaffLanguage/cleanCopy pipeline the HTML uses.

## OPTIONAL (not wrong, but worth doing)
- **O1. Titles over 65 characters:**
  - gutter-guard-cost-cherry-hill-nj (80): "Cherry Hill, NJ Gutter Guard Pricing: What Drives the Cost (2026) | CleanGutters" → "Gutter Guard Cost in Cherry Hill, NJ (2026) | CleanGutters"
  - oelo-vs-diy-professional-install (66) → "Oelo vs DIY Install Compared | CleanGutters Lighting"
  - north-wales-pa-gutter-guards (70). It's noindex, so leave it.
- **O2. Meta descriptions over 165 characters:** blog.html (186), gutter-installation.html (170), gutter-guard-cost-cherry-hill-nj.html (170). Trim each to about 155.
- **O3. Template filler:**
  - "Its history goes back to YYYY." and "[Town] sits in hardwood country." / "sits in pine-and-oak country." appear 117 times across the town pages (93 distinct sentences). Delete both templates in generate.mjs/copy files.
  - "[Town] is a community in [County], Pennsylvania." is repeated next to a near-identical sentence on furlong, center-valley, southampton, vineland, millville and collegeville. Delete the second one.
- **O4. Same-page distance inconsistency:** king-of-prussia-pa says both "about 15 miles" and "about 20 miles". Use "about 20 miles" in both places.
- **O5. Schema priceRange:** "$$" on the homepage, "$" on town pages. Use "$$" everywhere.
- **O6. "Same-Day Service Available" / "Fast emergency response" / "Same-Day Gutter Installation"** (gutter-services, gutter-repair, gutter-installation, downspout-services, seamless-gutters, fascia-soffit-repair, index). For a one-person business, change to "Same-day service when the schedule allows". Delete "Fast emergency response".
- **O7. Legacy AI-style blog posts** with dozens of invented damage-cost and ROI figures beyond those in M10: permanent-lights-vs-christmas-lights, gutter-guard-roi-south-jersey, permanent-lights-cost-south-jersey, permanent-lighting-home-value, hurricane-season-gutter-guards-nj-2026, ladder-safety-gutters-lighting, gutter-guards-prevent-foundation-damage, prevent-ice-dams-gutter-guards, 5-signs-gutters-need-guards, why-gutter-guards-essential-south-jersey, outdoor-lighting-security-nj. Either noindex them or cut each to the sourced facts.
- **O8. Empty public files:** gutters.outline.txt, lighting.outline.txt and services.outline.txt are 0 bytes, and the live site serves them with a 200. Delete them.
- **O9. Customer quotes** "The team arrived right on time..." (index, reviews) and "Alex and his team" (haddonfield) are real reviews. They're fine to keep, but drop "The team arrived..." from the homepage carousel if you want zero team wording.
- **O10. Contact email** cleangutters2008@gmail.com shows "2008" next to "since 2009" in every footer. Cosmetic only.

## What is holding us back against the competition
1. **Town pages read as machine-written.** They make up 133 of 200 pages, and the 244 sentences in Appendix A are on 82 of them. Google's helpful-content systems and real homeowners both discount copy like "The park orients a caller." All Pro's Cherry Hill page (about 1,650 words, plain and human) and Apex's (about 2,000 words, with prices) read like a person wrote them. Cleaning Appendix A and B is the single biggest on-site lift.
2. **Lost leads.** 11 pages have dead "Get Free Estimate" buttons, and the paid North Wales page posts to an endpoint that didn't respond. Paid clicks that can't convert hurt both revenue and Google Ads conversion learning.
3. **Trust contradictions** that Google and AI answer engines pick up:
   - 18 years vs 15+ years;
   - a "founded 2009" stat card in the public JSON;
   - "certified Oelo installer since 2009";
   - Gutterglove "lifetime" vs "40-year";
   - 6 different guard prices and 7 different lighting prices.
   Consistent facts are what entity matching and AI overviews reward.
4. **Off-site (Google channels only):**
   - Keep pushing Maps edits and redressal on the competitor fake or address-violating listings, since that's what lets All Pro outrank us.
   - BBB, Trustpilot and the old Nextdoor page still show the old name, pending those companies' review.
   - Citations and NAP must match "CleanGutters Lighting, Cherry Hill NJ, 856-874-6640" everywhere.
   - The site ranks around #5 for "gutter guards near me cherry hill nj". On-site, cleaning up the town pages and fixing the dead CTAs is what moves that.

## Second self-check pass (done)
- Re-verified that every quoted must-fix string exists verbatim in 1b73bfb dist: 41 of 41 found.
- Re-checked that the Supabase lead endpoint is alive (405 to GET) and that the North Wales endpoint fails from this box.
- Removed 4 false positives from Appendix A, and turned 3 FAQ or lead sentences into rewrites instead of deletes.
- Note: sentence splitting broke at abbreviations ("U.S. Route", "St.", "Mr."), so fragments like "Route 30." are extraction artifacts and are not listed.

## Appendix A: robotic, nonsensical or SEO-artifact sentences on town pages (244). Each is deleted unless a rewrite is given.

- `woodbury-nj.html` (source: copy-nj.mjs): "Zip code 08096 is the city." → **delete**
- `woodbury-nj.html` (source: copy-nj.mjs): "The courthouse and the meetinghouse place the block." → **delete**
- `woodbury-nj.html` (source: copy-nj.mjs): "The Friends Meeting and the courthouse remain directions." → **delete**
- `woodbury-nj.html` (source: copy-nj.mjs): "Woodbury Heights is named when that edge is the house." → **delete**
- `woodbury-nj.html` (source: copy-nj.mjs): "West Deptford's long post-war gutters, National Park, and Woodbury Heights explain the map around the seat." → **delete**
- `marlton-nj.html` (source: generate.mjs): "Evesham Township is the municipality, and the gutter at Kings Grant is not the gutter off Route 70." → **rewrite** → "Marlton is part of Evesham Township, and gutters in Kings Grant and along Route 70 face different debris."
- `marlton-nj.html` (source: marlton-extra.mjs): "People also type this as gutter guards Evesham NJ." → **delete**
- `marlton-nj.html` (source: medford-extra.mjs): "Homeowners also type this as gutter cleaning Marlton NJ." → **delete**
- `pennsauken-nj.html` (source: copy-nj.mjs): "The old Pennsauken Mart site is still a landmark people use when they give directions." → **delete**
- `pennsauken-nj.html` (source: copy-nj.mjs): "It is a place on the map." → **delete**
- `florence-nj.html, pennsauken-nj.html` (source: copy-nj.mjs): "The appointment is the house." → **delete**
- `pennsauken-nj.html` (source: copy-nj.mjs): "The Mart site can orient the drive." → **delete**
- `pilesgrove-nj.html` (source: copy-nj.mjs): "ZIP code 08098 is the postal code." → **delete**
- `pilesgrove-nj.html` (source: copy-nj.mjs): "In 1979 Pilesgrove enacted New Jersey's first right-to-farm ordinance, which is a fact about the township's farmland, not a claim about any particular roof." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "Alex quotes the house in Williamstown." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "He does not quote Monroe Township as a single roof, and he does not reuse a Glassboro note here." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "ZIP code 08094 is the postal code." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "None of them is a hanger count." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "A Williamstown gutter is measured in Williamstown." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "The golf club, the airport, and Hospitality Creek place the call." → **delete**
- `williamstown-nj.html` (source: copy-nj.mjs): "It is a direction, not a footage he copies down the highway." → **delete**
- `brick-nj.html` (source: copy-mid.mjs): "Point Pleasant and Mantoloking pull toward the water, which is why a caller may say a Brick house is near the beach when the roof is still a mainland eave with a bay breeze." → **delete**
- `brick-nj.html` (source: copy-mid.mjs): "The estimate is one lot inside it." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "He does not average those addresses into one Media figure." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "It is not a Downtown Media eave." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "Upper Providence and Nether Providence explain the ZIP." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "They do not explain the hangers." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "The Media Theatre, the Armory, and the courthouse stay landmarks." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "They are not footage." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "Glen Providence Park can place one side of town and Rose Tree Park another." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "None of those parks is the roof." → **delete**
- `media-pa.html` (source: copy-pa.mjs): "Veterans Square and State Street are easy to point at." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "Zip code 08046 is the township." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "The park name on the section is the housing." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "The repetition is the trap." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "Mill Creek Park locates the wider township." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "It is not the gutter." → **delete**
- `willingboro-nj.html` (source: copy-nj.mjs): "The ladder says what the name cannot." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "Alex uses the river, the mill, and the museum to understand which part of the city a caller means." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "The estimate is the house." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "ZIP code 19320 is the city's postal code." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "The West Branch Brandywine orients the city the way U.S." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "Neither one is a gutter." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "The steel mill is a landmark for the industrial side of town." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "He does not quote the mill." → **delete**
- `coatesville-pa.html` (source: copy-pa.mjs): "The visit is one house in that city." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "Six Flags Great Adventure is the landmark people use when they explain which part of the township they mean." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "It is not a house." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "Zip code 08527 is the one we schedule." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "When one of those is the call, it is a different roof, not a continuation of this note." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "Alex measures the house he is on." → **delete**
- `jackson-nj.html` (source: copy-nj.mjs): "The park stays a direction you can say out loud." → **delete**
- `howell-nj.html` (source: copy-nj.mjs): "Allaire State Park and the Manasquan Reservoir are map landmarks, not fascia we are repairing." → **delete**
- `howell-nj.html` (source: copy-nj.mjs): "Route 9 is the ribbon people use for directions." → **delete**
- `howell-nj.html` (source: copy-nj.mjs): "The houses set back from it are the work." → **delete**
- `howell-nj.html` (source: copy-nj.mjs): "A Howell estimate does not slide onto their houses." → **delete**
- `mount-laurel-nj.html` (source: mount-laurel-extra.mjs): "People also look this township up as Mt Laurel." → **delete**
- `downingtown-pa.html` (source: copy-pa.mjs): "Zip code 19335 covers the borough and the close-in streets." → **delete**
- `downingtown-pa.html` (source: copy-pa.mjs): "They are the surrounding map." → **delete**
- `downingtown-pa.html` (source: copy-pa.mjs): "A Downingtown row is quoted as a Downingtown row." → **delete**
- `downingtown-pa.html` (source: copy-pa.mjs): "Kerr Park and the creek explain the damp." → **delete**
- `philadelphia-pa.html` (source: town-guard-copy.mjs): "Center City high-rises are not the job." → **delete**
- `alloway-nj.html` (source: copy-mid.mjs): "A lane with a barn under the same pines needs a plain note about which roof is the house." → **delete**
- `alloway-nj.html` (source: copy-mid.mjs): "Woodstown, Salem, Quinton, and Elmer are how people place the house." → **delete**
- `mount-ephraim-nj.html` (source: copy-nj.mjs): "Zip code 08059 covers them." → **delete**
- `mount-ephraim-nj.html` (source: copy-nj.mjs): "Kings Highway is the other landmark people use to explain the block." → **delete**
- `mount-ephraim-nj.html` (source: copy-nj.mjs): "It gets you to the right street." → **delete**
- `mount-ephraim-nj.html` (source: copy-nj.mjs): "Mesh over a crushed outlet does not invent a new exit." → **delete**
- `mount-ephraim-nj.html` (source: copy-nj.mjs): "The borough center and the Pike locate the house." → **delete**
- `franklin-township-nj.html` (source: copy-nj.mjs): "Those roads are how a caller gives the cross street." → **delete**
- `franklin-township-nj.html` (source: copy-nj.mjs): "He does not reuse those notes here." → **delete**
- `sewell-nj.html` (source: copy-nj.mjs): "Zip code 08080 covers the residential sections, Turnersville, the streets off Greentree Road, and the lots toward Hurffville." → **delete**
- `sewell-nj.html` (source: copy-nj.mjs): "A two-story eave is the work." → **delete**
- `sewell-nj.html` (source: copy-nj.mjs): "The Turnersville commercial edge is not the roof." → **delete**
- `sewell-nj.html` (source: copy-nj.mjs): "Alex makes the climb he wrote down." → **delete**
- `sewell-nj.html` (source: copy-nj.mjs): "The park and the township building remain directions." → **delete**
- `east-goshen-pa.html` (source: copy-pa.mjs): "The park orients a caller." → **delete**
- `cheltenham-pa.html` (source: copy-pa.mjs): "That creek is the water, not a claim about any one gutter." → **delete**
- `doylestown-pa.html` (source: copy-pa.mjs): "Alex measures the roof he is on." → **delete**
- `doylestown-pa.html` (source: copy-pa.mjs): "He does not reuse a Doylestown note when he gets there." → **delete**
- `doylestown-pa.html` (source: copy-pa.mjs): "Court Street is easy to point at." → **delete**
- `lakewood-nj.html` (source: copy-nj.mjs): "ZIP code 08701 is the postal code." → **delete**
- `lakewood-nj.html` (source: copy-nj.mjs): "The yeshiva and the lake orient a caller." → **delete**
- `lakewood-nj.html` (source: copy-nj.mjs): "They do not describe hangers." → **delete**
- `pennsville-nj.html` (source: copy-nj.mjs): "ZIP code 08070 is the postal code." → **delete**
- `pennsville-nj.html` (source: copy-nj.mjs): "Fort Mott is a landmark at the river edge." → **delete**
- `pennsville-nj.html` (source: copy-nj.mjs): "It is not the gutter on a house in Central Park or Churchtown." → **delete**
- `hamilton-nj.html` (source: copy-nj.mjs): "The interstate gets you here." → **delete**
- `hamilton-nj.html` (source: copy-nj.mjs): "It is not part of the roof." → **delete**
- `hamilton-nj.html` (source: copy-nj.mjs): "Those end as different notes." → **delete**
- `hamilton-nj.html` (source: copy-nj.mjs): "A guard is the note that follows only when the trough can carry water, not the note that starts the visit." → **delete**
- `bensalem-pa.html` (source: town-guard-copy.mjs): "Neshaminy State Park and the Parx corridor are landmarks, not identical roofs." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "Zip code 08066 is the borough." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "Broad Street and the riverfront are how people give directions." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "They are landmarks." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "The eave on the house is the work." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "That is the condition the estimate is about, not a general remark about river towns." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "Broad Street gets you to the turn." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "It is not part of the footage." → **delete**
- `paulsboro-nj.html` (source: copy-nj.mjs): "This written note does not travel with them." → **delete**
- `trenton-nj.html` (source: copy-mid.mjs): "The State House orients everyone." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "That intersection is the whole description the place has." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "Alex does not invent a downtown for it." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "ZIP code 18925 is the postal code for the community." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "He does not average the intersection." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "A Furlong estimate is not a borough figure carried out to the township line." → **delete**
- `furlong-pa.html, yardley-pa.html` (source: copy-nj.mjs): "The neighbors explain the map." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "The gutter is the one on the address." → **delete**
- `furlong-pa.html` (source: copy-pa.mjs): "They are not a footage he copies onto the next property across the township line." → **delete**
- `radnor-pa.html` (source: copy-pa.mjs): "The inspection is the roof." → **delete**
- `bryn-mawr-pa.html` (source: copy-pa.mjs): "Zip code 19010 covers the village and the residential streets around it." → **delete**
- `bryn-mawr-pa.html` (source: copy-pa.mjs): "The stain is the evidence." → **delete**
- `bryn-mawr-pa.html` (source: copy-pa.mjs): "The install is his." → **delete**
- `beachwood-nj.html` (source: copy-mid.mjs): "That closeness, and the low eave under it, is the local version of a gutter problem, repeated from the Route 9 lots to the streets that face the river." → **delete**
- `warminster-pa.html` (source: copy-pa.mjs): "ZIP code 18974 is the postal code." → **delete**
- `pike-creek-de.html` (source: copy-de.mjs): "Those names place the street." → **delete**
- `penns-grove-nj.html` (source: copy-nj.mjs): "ZIP code 08069 is the postal code the borough shares in conversation with Carneys Point, and that shared mail is exactly why Alex refuses to treat the two as one roof." → **delete**
- `penns-grove-nj.html` (source: copy-nj.mjs): "The church and Pitman Street place the borough." → **delete**
- `penns-grove-nj.html` (source: copy-nj.mjs): "The plant across the line is Carneys Point, and it is not the house he was called to see." → **delete**
- `west-chester-pa.html` (source: copy-pa.mjs): "Spring is its own mess here." → **delete**
- `west-chester-pa.html` (source: copy-pa.mjs): "The county seat's courthouse square is how people give directions." → **delete**
- `west-chester-pa.html` (source: copy-pa.mjs): "Houses facing Marshall Square Park are the short-eave version up close: a Victorian twin, a maple at the curb, a leader that turns at the step." → **delete**
- `west-chester-pa.html` (source: copy-pa.mjs): "East Bradford is the long version of Chester County." → **delete**
- `berkeley-township-nj.html` (source: copy-nj.mjs): "ZIP code 08721 is the postal code." → **delete**
- `berkeley-township-nj.html` (source: copy-nj.mjs): "The inspection is the roof he was called about." → **delete**
- `lawrenceville-nj.html` (source: copy-nj.mjs): "Zip code 08648 covers the calls." → **delete**
- `lawrenceville-nj.html` (source: copy-nj.mjs): "The Lawrenceville School marks the map." → **delete**
- `lawrenceville-nj.html` (source: copy-nj.mjs): "It is not the roof on the estimate." → **delete**
- `lawrenceville-nj.html` (source: copy-nj.mjs): "Those notes stay in their own handwriting." → **delete**
- `galloway-nj.html` (source: copy-nj.mjs): "The reserve places the landscape." → **delete**
- `galloway-nj.html` (source: copy-nj.mjs): "It does not place a downspout." → **delete**
- `galloway-nj.html` (source: copy-nj.mjs): "He inspects the house in the community the caller named, whether that is Cologne, Oceanville, or the township center." → **delete**
- `mullica-hill-nj.html` (source: copy-nj.mjs): "Zip code 08062 covers the area." → **delete**
- `mullica-hill-nj.html` (source: copy-nj.mjs): "The shops mark the village." → **delete**
- `mullica-hill-nj.html` (source: copy-nj.mjs): "Three houses, three notes." → **delete**
- `mullica-hill-nj.html` (source: copy-nj.mjs): "The estimate names which of those is the house." → **delete**
- `vineland-nj.html` (source: copy-nj.mjs): "They are not the gutter." → **delete**
- `vineland-nj.html` (source: copy-nj.mjs): "The visit is one house in that city, in the locality the address names." → **delete**
- `east-windsor-nj.html` (source: copy-nj.mjs): "He does not reuse a West Windsor note here, and he does not reuse a Robbinsville note." → **delete**
- `east-windsor-nj.html` (source: copy-nj.mjs): "It is a direction." → **delete**
- `willow-grove-pa.html` (source: copy-pa.mjs): "Those roads are how a caller describes the house." → **delete**
- `willow-grove-pa.html` (source: copy-pa.mjs): "ZIP code 19090 covers the CDP." → **delete**
- `willow-grove-pa.html` (source: copy-pa.mjs): "The mall and the old park place the community." → **delete**
- `willow-grove-pa.html` (source: copy-pa.mjs): "They do not place the hanger." → **delete**
- `willow-grove-pa.html` (source: copy-pa.mjs): "Horsham and Hatboro stay neighbors." → **delete**
- `pemberton-nj.html` (source: copy-nj.mjs): "Zip code 08068 is the one we schedule." → **delete**
- `pemberton-nj.html` (source: copy-nj.mjs): "It is not the house, and it is not a stand-in for what is in a gutter on Hanover Street or out in the pines." → **delete**
- `pemberton-nj.html` (source: copy-nj.mjs): "Borough houses get the tight-lot version." → **delete**
- `pemberton-nj.html` (source: copy-nj.mjs): "Southampton stays outside the note." → **delete**
- `winslow-township-nj.html` (source: copy-nj.mjs): "ZIP code 08095 is the postal code." → **delete**
- `winslow-township-nj.html` (source: copy-nj.mjs): "A Hammonton estimate is not a Winslow estimate." → **delete**
- `upper-darby-pa.html` (source: copy-pa.mjs): "Delaware County's dense township is twins." → **delete**
- `upper-darby-pa.html` (source: copy-pa.mjs): "Alex uses the landmarks to arrive." → **delete**
- `upper-darby-pa.html` (source: copy-pa.mjs): "He uses the roof to write." → **delete**
- `upper-darby-pa.html` (source: copy-pa.mjs): "The repetition is the twins." → **delete**
- `upper-darby-pa.html` (source: copy-pa.mjs): "The address changes." → **delete**
- `manchester-township-nj.html` (source: copy-nj.mjs): "Zip code 08759 is the scheduling zip." → **delete**
- `manchester-township-nj.html` (source: copy-nj.mjs): "Route 70 gets you there and remains a direction." → **delete**
- `manchester-township-nj.html` (source: copy-nj.mjs): "The pines are the debris." → **delete**
- `norristown-pa.html` (source: copy-pa.mjs): "DeKalb Street is the spine." → **delete**
- `norristown-pa.html` (source: copy-pa.mjs): "Elmwood Park Zoo is a landmark for the north side." → **delete**
- `norristown-pa.html` (source: copy-pa.mjs): "The roof that overflows is a house, not the zoo fence." → **delete**
- `norristown-pa.html` (source: copy-pa.mjs): "A Norristown inspection does not borrow a number from any of them." → **delete**
- `west-goshen-pa.html` (source: copy-pa.mjs): "ZIP code 19380 is the township's postal code." → **delete**
- `west-goshen-pa.html` (source: copy-pa.mjs): "He does not reuse a borough estimate on a township roof." → **delete**
- `maurice-river-nj.html` (source: copy-nj.mjs): "The river places the township." → **delete**
- `princeton-nj.html` (source: town-guard-copy.mjs): "Palmer Square is the postcard." → **delete**
- `hockessin-de.html` (source: copy-de.mjs): "ZIP code 19707 is the postal code." → **delete**
- `hockessin-de.html` (source: copy-de.mjs): "The meeting house, Swift Memorial Park, and the school zone place the address." → **delete**
- `haverford-pa.html` (source: copy-pa.mjs): "Brookline Boulevard is the commercial spine people use for directions." → **delete**
- `glassboro-nj.html` (source: copy-nj.mjs): "Rowan University is the landmark everyone uses to give directions, and it is not the job site." → **delete**
- `glassboro-nj.html` (source: copy-nj.mjs): "The university up the road remains a direction." → **delete**
- `glassboro-nj.html` (source: copy-nj.mjs): "A Glassboro visit does not borrow their numbers." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "Alex uses those names to understand which part of the borough a caller means." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "A Collegeville gutter is quoted in Collegeville." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "It is not a Royersford note with the borough name changed." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "The Perkiomen Bridge can orient the visit." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "It is not the eave." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "Ursinus College places one side of the borough." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "The creek and the bridge place the other." → **delete**
- `collegeville-pa.html` (source: copy-pa.mjs): "Royersford stays the neighbor." → **delete**
- `springfield-pa.html` (source: copy-pa.mjs): "The mall and the pike are landmarks." → **delete**
- `springfield-pa.html` (source: copy-pa.mjs): "Zip code 19064 is the township's number." → **delete**
- `bridgeton-nj.html` (source: copy-nj.mjs): "ZIP code 08302 is the postal code." → **delete**
- `bridgeton-nj.html` (source: copy-nj.mjs): "The courthouse square can orient a caller." → **delete**
- `bridgeton-nj.html` (source: copy-nj.mjs): "He does not borrow a Fairfield note, where Sea Breeze and Fairton are the centers, and apply it to a Bridgeton block beside Sunset Lake." → **delete**
- `freehold-nj.html` (source: copy-nj.mjs): "Zip code 07728 is the one we schedule." → **delete**
- `freehold-nj.html` (source: copy-nj.mjs): "The courthouse and the battlefield stay landmarks." → **delete**
- `wilmington-de.html` (source: core-town-detail.mjs): "What gets said before mesh goes on a gutter that should be replaced?" → **rewrite (FAQ question)** → "What happens if a gutter should be replaced instead of covered?"
- `salem-nj.html` (source: copy-nj.mjs): "Zip code 08079 is the city." → **delete**
- `northampton-township-pa.html` (source: copy-pa.mjs): "The English namesake is a fact about the township." → **delete**
- `moorestown-nj.html` (source: core-town-detail.mjs): "The mall area is a landmark for scheduling, not a house style." → **delete**
- `moorestown-nj.html` (source: medford-extra.mjs): "People also type this search as gutter guards Moorestown NJ." → **delete**
- `moorestown-nj.html` (source: medford-extra.mjs): "Homeowners also type this as gutter cleaning Moorestown NJ." → **delete**
- `chester-pa.html` (source: copy-pa.mjs): "Highland Gardens and Sun Village are residential streets, not the waterfront photograph." → **delete**
- `chester-pa.html` (source: copy-pa.mjs): "A Trainer downspout is measured in Trainer." → **delete**
- `hammonton-nj.html` (source: copy-nj.mjs): "Zip code 08037 covers the downtown along Bellevue, the farm edges, those pine streets, and the lots toward the railroad." → **delete**
- `hammonton-nj.html` (source: copy-nj.mjs): "The rows of fields stay in the scenery." → **delete**
- `hammonton-nj.html` (source: copy-nj.mjs): "About 40 minutes from Cherry Hill, down the White Horse Pike, gets you to the sign." → **delete**
- `millville-nj.html` (source: copy-nj.mjs): "ZIP code 08332 is the city's postal code." → **delete**
- `millville-nj.html` (source: copy-nj.mjs): "The river orients the city the way Laurel Lake orients one residential edge." → **delete**
- `yardley-pa.html` (source: copy-pa.mjs): "Yardley Borough Hall is a landmark on that side." → **delete**
- `yardley-pa.html` (source: copy-pa.mjs): "Zip code 19067 covers the pair." → **delete**
- `yardley-pa.html` (source: copy-pa.mjs): "Neither one is the inspection." → **delete**
- `yardley-pa.html` (source: copy-pa.mjs): "The Delaware Canal and Main Street can orient the visit." → **delete**
- `medford-nj.html` (source: town-guard-copy.mjs): "Pine needles are the local version of that story." → **delete**
- `medford-nj.html` (source: medford-extra.mjs): "People also type this search as gutter guards Medford NJ." → **delete**
- `medford-nj.html` (source: medford-extra.mjs): "Needles are the debris." → **delete**
- `medford-nj.html` (source: medford-extra.mjs): "Homeowners also type this as gutter cleaning Medford NJ." → **delete**
- `burlington-nj.html` (source: copy-mid.mjs): "Burlington Island, nearby in the Delaware, orients the water side of the map." → **delete**
- `voorhees-nj.html` (source: town-guard-copy.mjs): "If a miter is open or a downspout is packed solid, that gets said out loud before anyone talks about a guard." → **delete**
- `voorhees-nj.html` (source: medford-extra.mjs): "People also type this search as gutter guards Voorhees NJ." → **delete**
- `voorhees-nj.html` (source: voorhees-extra.mjs): "An open miter gets said before any guard." → **delete**
- `voorhees-nj.html` (source: core-town-detail.mjs): "Say so, out loud, if a repair comes first." → **delete**
- `voorhees-nj.html` (source: core-town-detail.mjs): "An open miter or a downspout packed solid gets said before any guard." → **delete**
- `voorhees-nj.html` (source: medford-extra.mjs): "Homeowners also type this as gutter cleaning Voorhees NJ." → **delete**
- `new-castle-de.html` (source: copy-mid.mjs): "The installation is his." → **delete**
- `new-castle-de.html` (source: copy-mid.mjs): "Zip 19720 is the mailing label." → **delete**
- `carneys-point-nj.html` (source: copy-mid.mjs): "The Delaware Memorial Bridge marks the approach houses." → **delete**
- `carneys-point-nj.html` (source: copy-mid.mjs): "Penns Grove can be the landmark a caller uses and still be the wrong footage for this lot." → **delete**
- `camden-nj.html` (source: copy-mid.mjs): "The short hop is a fact about the schedule." → **delete**
- `camden-nj.html` (source: copy-mid.mjs): "A Camden row is measured as itself." → **delete**
- `camden-nj.html` (source: copy-mid.mjs): "Proximity to the shop changes the drive." → **delete**
- `deptford-nj.html` (source: copy-nj.mjs): "ZIP code 08096 is the postal code." → **delete**
- `deptford-nj.html` (source: copy-nj.mjs): "The mall places one call." → **delete**
- `deptford-nj.html` (source: copy-nj.mjs): "The preserve places another." → **delete**
- `haddonfield-nj.html` (source: generate.mjs): "Haddonfield is a small borough, and the gutter on Kings Highway is not the gutter facing Hopkins Pond." → **rewrite** → "Haddonfield is a small borough, but gutters on Kings Highway and near Hopkins Pond face different conditions."
- `haddonfield-nj.html` (source: medford-extra.mjs): "People also type this search as gutter guards Haddonfield NJ." → **delete**
- `haddonfield-nj.html` (source: medford-extra.mjs): "Homeowners also type this as gutter cleaning Haddonfield NJ." → **delete**
- `bristol-pa.html` (source: copy-pa.mjs): "Zip code 19007 is the borough's number and the one he schedules against." → **delete**
- `egg-harbor-township-nj.html` (source: copy-nj.mjs): "It is not a county price pulled up from Atlantic County." → **delete**
- `egg-harbor-township-nj.html` (source: copy-nj.mjs): "Mays Landing stays a separate call." → **delete**
- `pleasantville-nj.html` (source: copy-nj.mjs): "ZIP code 08232 is the postal code." → **delete**
- `tredyffrin-pa.html` (source: copy-pa.mjs): "The park places the northern end." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "The river and Lake Lenape explain the air and give people a landmark." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "They are not the surface being repaired." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "None of that is measured from Main Street." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "They do not tell anyone the pitch." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "The county seat is where the house is." → **delete**
- `mays-landing-nj.html` (source: copy-nj.mjs): "That inspection is the visit." → **delete**
- `west-deptford-nj.html` (source: copy-nj.mjs): "They do not tell us the pitch." → **delete**
- `exton-pa.html` (source: copy-pa.mjs): "Exton Square and Exton Park orient a driver." → **delete**
- `pittsgrove-nj.html` (source: copy-nj.mjs): "ZIP code 08318 is the postal code." → **delete**
- `pittsgrove-nj.html` (source: copy-nj.mjs): "He does not average the township because the lakes and the villages share a mayor." → **delete**

## Appendix B: same sentence repeated on one page (183 instances on 128 pages): delete the extra copies

- `best-gutter-guards-pine-needles-nj.html` x2: "Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware."
- `blog/best-low-maintenance-gutter-guards-for-elderly-homeowners.html` x2: "Best low-maintenance gutter guards for elderly homeowners 2026"
- `blog/leafblaster-pro-product-review.html` x2: "LeafBlaster Pro Product Review - Is It Worth It?"
- `blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.html` x2: "Permanent roofline lighting installers ranked by craftsmanship 2026"
- `downspout-services.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `faq.html` x2: "CleanGutters' lifetime transferable warranty, in writing, plus the manufacturer's 40-year limited parts warranty on the micro-mesh."
- `faq.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `fascia-soffit-repair.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `gutter-cleaning-vs-guards-cost.html` x2: "Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware."
- `gutter-cleaning.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `gutter-guards-cost.html` x2: "Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware."
- `gutter-installation.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `gutter-repair.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `gutters.html` x2: "Installation time depends on the size and layout of the job."
- `gutters.html` x3: "Micro-mesh is fitted to existing gutters that are in sound condition."
- `gutters.html` x2: "The manufacturer chooses whether to repair or replace a covered part."
- `gutters.html` x2: "Exclusions include storm or hail damage, sap, moss, contact with copper, improper maintenance, and damaged gutters."
- `gutters.html` x2: "CleanGutters accepts all forms of payment and offers customer financing through Acorn Finance, which funds the customer directly."
- `index.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `same-day-gutter-service.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `seamless-gutters.html` x2: "Thank you—Alex will text or call you within 5 minutes."
- `service-areas/abington-pa.html` x2: "It is about 10 miles from our Cherry Hill base, so Abington estimates are usually easy to fit in."
- `service-areas/abington-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/alloway-nj.html` x2: "It is roughly 30 miles from Cherry Hill, so Alloway estimates are booked on set days with nearby towns."
- `service-areas/amity-pa.html` x2: "It is roughly 45 miles from Cherry Hill, so Amity estimates are booked on set days with nearby towns."
- `service-areas/beachwood-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Beachwood estimates are booked on set days with nearby towns."
- `service-areas/beachwood-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/bear-de.html` x2: "It is roughly 40 miles from Cherry Hill, so Bear estimates are booked on set days with nearby towns."
- `service-areas/bensalem-pa.html` x2: "It is roughly 10 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/berkeley-township-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Berkeley Township estimates are booked on set days with nearby towns."
- `service-areas/berlin-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/blue-bell-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/brick-nj.html` x2: "It is roughly 50 miles from Cherry Hill, so Brick estimates are booked on set days with nearby towns."
- `service-areas/brick-nj.html` x2: "It resists salt air better than plain steel or plastic and keeps sand and grit out."
- `service-areas/bridgeton-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Bridgeton estimates are booked on set days with nearby towns."
- `service-areas/bristol-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/bristol-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/bryn-mawr-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/bryn-mawr-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/burlington-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/camden-nj.html` x2: "It is about 5 miles from our Cherry Hill base, so Camden estimates are usually easy to fit in."
- `service-areas/carneys-point-nj.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/cheltenham-pa.html` x2: "It is about 10 miles from our Cherry Hill base, so Cheltenham estimates are usually easy to fit in."
- `service-areas/cheltenham-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/cherry-hill-nj.html` x2: "Cherry Hill is where CleanGutters Lighting is based, so estimates here are the quickest to schedule."
- `service-areas/chester-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/coatesville-pa.html` x2: "It is roughly 40 miles from Cherry Hill, so Coatesville estimates are booked on set days with nearby towns."
- `service-areas/collegeville-pa.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/deptford-nj.html` x2: "It is about 10 miles from our Cherry Hill base, so Deptford estimates are usually easy to fit in."
- `service-areas/downingtown-pa.html` x2: "It is roughly 35 miles from Cherry Hill, so Downingtown estimates are booked on set days with nearby towns."
- `service-areas/downingtown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/doylestown-pa.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/doylestown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/east-goshen-pa.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/east-windsor-nj.html` x2: "Etra Lake Park is in the eastern part of the township."
- `service-areas/east-windsor-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so East Windsor estimates are booked on set days with nearby towns."
- `service-areas/east-windsor-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/egg-harbor-township-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Egg Harbor Township estimates are booked on set days with nearby towns."
- `service-areas/egg-harbor-township-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/ewing-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/ewing-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/exton-pa.html` x2: "It is roughly 30 miles from Cherry Hill, so Exton estimates are booked on set days with nearby towns."
- `service-areas/exton-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/fairfield-nj.html` x2: "It is roughly 40 miles from Cherry Hill, so Fairfield estimates are booked on set days with nearby towns."
- `service-areas/falls-township-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/florence-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/franklin-township-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/freehold-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Freehold estimates are booked on set days with nearby towns."
- `service-areas/freehold-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/furlong-pa.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/galloway-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Galloway estimates are booked on set days with nearby towns."
- `service-areas/glassboro-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/gloucester-township-nj.html` x2: "It is about 10 miles from our Cherry Hill base, so Gloucester Township estimates are usually easy to fit in."
- `service-areas/haddonfield-nj.html` x2: "It is only a few miles from our Cherry Hill base, so Haddonfield estimates are among the quickest to schedule."
- `service-areas/haddonfield-nj.html` x2: "Haddonfield is part of our Camden County, NJ service area ."
- `service-areas/hamilton-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/hamilton-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/hammonton-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/hammonton-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/haverford-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/haverford-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/havertown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/hockessin-de.html` x2: "It is roughly 35 miles from Cherry Hill, so Hockessin estimates are booked on set days with nearby towns."
- `service-areas/hockessin-de.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/horsham-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/horsham-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/howell-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Howell estimates are booked on set days with nearby towns."
- `service-areas/howell-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/jackson-nj.html` x2: "It is roughly 40 miles from Cherry Hill, so Jackson estimates are booked on set days with nearby towns."
- `service-areas/jackson-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/lakewood-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Lakewood estimates are booked on set days with nearby towns."
- `service-areas/lakewood-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/langhorne-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/lawrenceville-nj.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/lawrenceville-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/levittown-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/levittown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/lower-merion-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/lower-merion-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/manchester-township-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Manchester Township estimates are booked on set days with nearby towns."
- `service-areas/manchester-township-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/maple-shade-nj.html` x2: "Call 856-874-6640 or send the form and Alex will set a time."
- `service-areas/marlton-nj.html` x2: "It is about 5 miles from our Cherry Hill base, so Marlton estimates are usually easy to fit in."
- `service-areas/marlton-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/marlton-nj.html` x2: "Marlton is part of our Burlington County, NJ service area ."
- `service-areas/marple-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/marple-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/maurice-river-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Maurice River Township estimates are booked on set days with nearby towns."
- `service-areas/mays-landing-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Mays Landing estimates are booked on set days with nearby towns."
- `service-areas/mays-landing-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/medford-nj.html` x2: "Alex handles the estimate and the installation."
- `service-areas/medford-nj.html` x2: "It is about 10 miles from our Cherry Hill base, so Medford estimates are usually easy to fit in."
- `service-areas/medford-nj.html` x2: "Medford is part of our Burlington County, NJ service area ."
- `service-areas/medford-nj.html` x2: "Landmarks are for scheduling, not for copying the last footage."
- `service-areas/media-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/media-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/middletown-bucks-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/middletown-de.html` x2: "It is roughly 50 miles from Cherry Hill, so Middletown estimates are booked on set days with nearby towns."
- `service-areas/millville-nj.html` x2: "It is roughly 40 miles from Cherry Hill, so Millville estimates are booked on set days with nearby towns."
- `service-areas/moorestown-nj.html` x2: "It is about 5 miles from our Cherry Hill base, so Moorestown estimates are usually easy to fit in."
- `service-areas/moorestown-nj.html` x2: "Moorestown is part of our Burlington County, NJ service area ."
- `service-areas/mount-ephraim-nj.html` x2: "It is about 5 miles from our Cherry Hill base, so Mount Ephraim estimates are usually easy to fit in."
- `service-areas/mullica-hill-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/new-castle-de.html` x2: "It is roughly 35 miles from Cherry Hill, so New Castle estimates are booked on set days with nearby towns."
- `service-areas/new-hope-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/newark-de.html` x2: "It is roughly 40 miles from Cherry Hill, so Newark estimates are booked on set days with nearby towns."
- `service-areas/newark-de.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/newtown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/norristown-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/northampton-township-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/paulsboro-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/pemberton-nj.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/pemberton-nj.html` x2: "Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter."
- `service-areas/penns-grove-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/pennsauken-nj.html` x2: "It is only a few miles from our Cherry Hill base, so Pennsauken estimates are among the quickest to schedule."
- `service-areas/pennsville-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Pennsville estimates are booked on set days with nearby towns."
- `service-areas/perkasie-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/philadelphia-pa.html` x2: "It is about 5 miles from our Cherry Hill base, so Philadelphia estimates are usually easy to fit in."
- `service-areas/pike-creek-de.html` x2: "Pike Creek is a census-designated place in New Castle County."
- `service-areas/pike-creek-de.html` x2: "It is roughly 40 miles from Cherry Hill, so Pike Creek estimates are booked on set days with nearby towns."
- `service-areas/pike-creek-de.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/pilesgrove-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/pittsgrove-nj.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/pleasantville-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Pleasantville estimates are booked on set days with nearby towns."
- `service-areas/pleasantville-nj.html` x2: "It resists salt air better than plain steel or plastic and keeps sand and grit out."
- `service-areas/plymouth-meeting-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/princeton-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Princeton estimates are booked on set days with nearby towns."
- `service-areas/princeton-nj.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/quakertown-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/radnor-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/ridley-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/salem-nj.html` x2: "It is roughly 35 miles from Cherry Hill, so Salem estimates are booked on set days with nearby towns."
- `service-areas/sewell-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/springfield-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/springfield-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/toms-river-nj.html` x2: "It is roughly 45 miles from Cherry Hill, so Toms River estimates are booked on set days with nearby towns."
- `service-areas/tredyffrin-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/tredyffrin-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/trenton-nj.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/upper-darby-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/upper-deerfield-nj.html` x2: "It is roughly 30 miles from Cherry Hill, so Upper Deerfield estimates are booked on set days with nearby towns."
- `service-areas/upper-township-nj.html` x2: "It is roughly 50 miles from Cherry Hill, so Upper Township estimates are booked on set days with nearby towns."
- `service-areas/uwchlan-pa.html` x2: "It is roughly 35 miles from Cherry Hill, so Uwchlan estimates are booked on set days with nearby towns."
- `service-areas/vineland-nj.html` x2: "It is roughly 30 miles from Cherry Hill, so Vineland estimates are booked on set days with nearby towns."
- `service-areas/voorhees-nj.html` x2: "It is about 5 miles from our Cherry Hill base, so Voorhees estimates are usually easy to fit in."
- `service-areas/voorhees-nj.html` x2: "Voorhees is part of our Camden County, NJ service area ."
- `service-areas/warminster-pa.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/warminster-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/west-chester-pa.html` x2: "It is roughly 30 miles from Cherry Hill, so West Chester estimates are booked on set days with nearby towns."
- `service-areas/west-chester-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/west-deptford-nj.html` x2: "It is roughly 10 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/west-goshen-pa.html` x2: "It is roughly 30 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/williamstown-nj.html` x2: "It is roughly 20 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/willingboro-nj.html` x2: "It is about 10 miles from our Cherry Hill base, so Willingboro estimates are usually easy to fit in."
- `service-areas/willow-grove-pa.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/willow-grove-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `service-areas/wilmington-de.html` x2: "Alex does the inspection and the installation."
- `service-areas/wilmington-de.html` x2: "It is roughly 30 miles from Cherry Hill, so Wilmington estimates are booked on set days with nearby towns."
- `service-areas/winslow-township-nj.html` x2: "It is roughly 15 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/woodbury-nj.html` x2: "It is about 10 miles from our Cherry Hill base, so Woodbury estimates are usually easy to fit in."
- `service-areas/yardley-pa.html` x2: "It is roughly 25 miles from our Cherry Hill base, a regular part of the weekly schedule."
- `service-areas/yardley-pa.html` x2: "It stops heavy oak leaves and the small seeds and flowers that pass through screens."
- `types-of-gutter-guards.html` x2: "Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware."

## Appendix C: public /content/blog/*.json staff and "in business" wording

87 of 175 JSON files contain crew/team/technician/staff/employee/workers/established/founded/in business wording. The 132 lines below refer to CleanGutters itself and contradict the one-owner-installer fact. Fix: stop publishing /content/blog/*.json, or regenerate them through the HTML sanitizer.

- content/blog/best-astoria-lighting-alternatives.json: "...com/) | South Jersey, Eastern PA, and Northern Delaware homeowners wanting one crew for lighting and gutters | Owner-installed roofline lighting, no subcontractors | Regional-only, single point of contact from quote to repa..."
- content/blog/best-astoria-lighting-alternatives.json: "...**   **TL;DR**  - CleanGutters Lighting wins for South Jersey, Eastern PA, and Northern Delaware homeowners who want one crew handling lighting and gutters..."
- content/blog/best-astoria-lighting-alternatives.json: "...>CleanGutters Lighting wins for South Jersey, Eastern PA, and Northern Delaware homeowners who want one crew handling lighting and gutters..."
- content/blog/best-astoria-lighting-alternatives.json: "...>CleanGutters Lighting</a></td> <td>South Jersey, Eastern PA, and Northern Delaware homeowners wanting one crew for lighting and gutters</td> <td>Owner-installed roofline lighting, no subcontractors</td> <td>Regional-only, single point of contact fr..."
- content/blog/best-astoria-lighting-alternatives.json: "...CleanGutters Lighting wins for South Jersey, Eastern PA, and Northern Delaware homeowners who want one crew handling lighting and gutters..."
- content/blog/best-fascia-and-soffit-repair-materials-compared.json: "...Aluminum: best fascia and soffit repair material for humid climates  Aluminum fascia and soffit is what most repair crews reach for first in South Jersey, Eastern PA, and Northern Delaware, and it's the material CleanGutters Lighting crews use most often when a..."
- content/blog/best-fascia-and-soffit-repair-materials-compared.json: "...Aluminum: best fascia and soffit repair material for humid climates</h2> <p>Aluminum fascia and soffit is what most repair crews reach for first in South Jersey, Eastern PA, and Northern Delaware, and it&#39;s the material CleanGutters Lighting crews use most often wh..."
- content/blog/best-gemstone-lighting-alternatives.json: "...>Yes, Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/best-gemstone-lighting-alternatives.json: "...Yes, Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/best-gemstone-lighting-alternatives.json: "...hting install lighting personally?**  Yes, Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/best-get-marvelous-lights-alternatives.json: "...>CleanGutters Lighting</a> if you want lighting and micro-mesh gutter protection installed by one crew; Trimlight if lighting alone is the only project on the list..."
- content/blog/best-gutter-guard-warranties-compared.json: "...ls only, or materials plus labor plus actual clog performance - **Who installs the job** — an owner-operator versus rotating subcontracted crews, since warranty honoring gets murky when the installer changes - **Documented performance backing the claim** — a rain-handling rating or..."
- content/blog/best-gutter-guard-warranties-compared.json: "...s plus labor plus actual clog performance</li> <li><strong>Who installs the job</strong> — an owner-operator versus rotating subcontracted crews, since warranty honoring gets murky when the installer changes</li> <li><strong>Documented performance backing the claim</strong> — a rain..."
- content/blog/best-gutter-guard-warranties-compared.json: "...CleanGutters Lighting installs every job personally rather than dispatching a subcontracted crew, and the warranty is written to transfer to the next homeowner, not just the person who signed the contract..."
- content/blog/best-gutter-guards-for-low-slope-roofs.json: "...unts to the gutter, not the shingles, avoiding new roof-deck penetrations</li> <li>Alex installs every job personally, not a subcontracted crew</li> <li>Backed by a transferable lifetime warranty</li> </ul> <p><strong>LeafBlaster Pro cons:</strong></p> <ul> <li>Costs more upfro..."
- content/blog/best-gutter-guards-for-low-slope-roofs.json: "...e - Mounts to the gutter, not the shingles, avoiding new roof-deck penetrations - Alex installs every job personally, not a subcontracted crew - Backed by a transferable lifetime warranty  **LeafBlaster Pro cons:** - Costs more upfront than a screen or foam guard - Overkill fo..."
- content/blog/best-gutter-guards-for-oak-trees-and-heavy-acorns.json: "...CleanGutters Lighting installs LeafBlaster Pro personally — owner Alex installs every job, not a subcontracted crew — which matters most at the seams and end caps where acorn caps otherwise find a gap..."
- content/blog/best-gutter-guards-for-older-homes-with-sagging-fascia.json: "...is is the system installed on more than 1,000 homes across South Jersey, and every install is done by Alex personally — not a subcontractor crew..."
- content/blog/best-gutter-guards-for-older-homes-with-sagging-fascia.json: "...pods, and pine needles - Transferable lifetime warranty follows the house to the next owner - Installed by the owner, not a subcontracted crew  **CleanGutters Lighting micro-mesh cons:** - Full benefit depends on gutters being cleaned out before install - Premium stainless stee..."
- content/blog/best-gutter-guards-for-older-homes-with-sagging-fascia.json: "...needles</li> <li>Transferable lifetime warranty follows the house to the next owner</li> <li>Installed by the owner, not a subcontracted crew</li> </ul> <p><strong>CleanGutters Lighting micro-mesh cons:</strong></p> <ul> <li>Full benefit depends on gutters being cleaned out be..."
- content/blog/best-gutter-guards-for-storm-heavy-regions.json: "...Every install is done by Alex personally, not a subcontractor crew, which matters when the fastening method has to hold under wind uplift during a storm..."
- content/blog/best-ice-dam-prevention-products-for-gutters.json: "...>CleanGutters Lighting founded</div></div></div></div><h2>Why this matters</h2> <p>Ice dams don&#39;t just look bad hanging off your roofline..."
- content/blog/best-ice-dam-prevention-products-for-gutters.json: "...CleanGutters Lighting founded..."
- content/blog/best-lux-lights-alternatives.json: "...ns for South Jersey, Eastern PA, and Northern Delaware homeowners who want owner-installed permanent roofline lighting, not a subcontracted crew..."
- content/blog/best-lux-lights-alternatives.json: "...want the same person quoting and installing the job, since Alex installs every project personally rather than routing it to a subcontracted crew..."
- content/blog/best-lux-lights-alternatives.json: "...</p> <p><strong>Where CleanGutters Lighting shines</strong></p> <ul> <li>Alex installs every job personally — no subcontracted crews</li> <li>Roofline lighting and gutter protection quoted and installed as one project when both are needed</li> <li>Local service area mea..."
- content/blog/best-lux-lights-alternatives.json: "...  **Where CleanGutters Lighting shines** - Alex installs every job personally — no subcontracted crews - Roofline lighting and gutter protection quoted and installed as one project when both are needed - Local service area means faster resp..."
- content/blog/best-micro-mesh-gutter-guard-brands-compared.json: "...n Delaware</li> <li>Owner-installed model means scheduling depends on one crew&#39;s availability</li> </ul> <p><strong>Best for:</strong> homeowners in the CleanGutters Lighting service area who want a stainless mic..."
- content/blog/best-micro-mesh-gutter-guard-brands-compared.json: "...overflow - Transferable lifetime warranty that follows the house at resale - One installer accountable for the whole job, not a rotating crew  **LeafBlaster Pro cons:** - Only available across South Jersey, Eastern Pennsylvania, and Northern Delaware - Owner-installed model me..."
- content/blog/best-micro-mesh-gutter-guard-brands-compared.json: "...ans scheduling depends on one crew's availability  **Best for:** homeowners in the CleanGutters Lighting service area who want a stainless micro-mesh system with a warranty..."
- content/blog/best-permanent-lighting-brands-for-smart-home-integration.json: "...oss South Jersey, Eastern PA, and Northern Delaware with 18 years of roofline work behind it - Owner does the install, not a subcontractor crew - Can integrate lighting alongside existing gutter and gutter guard work in one visit  **CleanGutters Lighting cons:** - Doesn't manufa..."
- content/blog/best-permanent-lighting-brands-for-smart-home-integration.json: "...th Jersey, Eastern PA, and Northern Delaware with 18 years of roofline work behind it</li> <li>Owner does the install, not a subcontractor crew</li> <li>Can integrate lighting alongside existing gutter and gutter guard work in one visit</li> </ul> <p><strong>CleanGutters Lighting..."
- content/blog/best-permanent-outdoor-lighting-systems-compared.json: "...work across South Jersey, Eastern PA, and Northern Delaware, with every job completed by owner Alex personally rather than a subcontracted crew..."
- content/blog/best-permanent-roofline-lighting-brands.json: "...on use - **Warranty transferability** — whether the coverage follows the house when you sell it - **Local service response** — how fast a technician can get back on your roof if a section goes dark - **Integration with existing roofline work** — whether Alex handles gutter and fascia is..."
- content/blog/best-permanent-roofline-lighting-brands.json: "...p>If you&#39;re in South Jersey, Eastern PA, or Northern Delaware, <strong>CleanGutters Lighting</strong> is the straightforward pick — one crew, one warranty, no subcontractors on your roof..."
- content/blog/best-permanent-roofline-lighting-brands.json: "...uld you choose?  If you're in South Jersey, Eastern PA, or Northern Delaware, **CleanGutters Lighting** is the straightforward pick — one crew, one warranty, no subcontractors on your roof..."
- content/blog/best-permanent-roofline-lighting-brands.json: "...erability</strong> — whether the coverage follows the house when you sell it</li> <li><strong>Local service response</strong> — how fast a technician can get back on your roof if a section goes dark</li> <li><strong>Integration with existing roofline work</strong> — whether Alex handles..."
- content/blog/best-pj-fitz-alternatives.json: "...ong>Best for:</strong> Homeowners in the tri-state footprint who want micro-mesh guards and roofline lighting handled by one owner-operated crew..."
- content/blog/best-pj-fitz-alternatives.json: "...CleanGutters Lighting wins among pj fitz alternatives for micro-mesh guards plus permanent roofline lighting from one owner-installed crew..."
- content/blog/best-pj-fitz-alternatives.json: "...leanGutters Lighting</th> <th>PJ Fitz</th> </tr> </thead> <tbody><tr> <td>Installer model</td> <td>Owner installs every job</td> <td>Crew-dependent</td> </tr> <tr> <td>Warranty</td> <td>Transferable lifetime on micro-mesh</td> <td>Varies by job</td> </tr> <tr> <td>Roof..."
- content/blog/best-pj-fitz-alternatives.json: "...  - CleanGutters Lighting wins among pj fitz alternatives for micro-mesh guards plus permanent roofline lighting from one owner-installed crew..."
- content/blog/best-pj-fitz-alternatives.json: "...ction  **Best for:** Homeowners in the tri-state footprint who want micro-mesh guards and roofline lighting handled by one owner-operated crew..."
- content/blog/best-pj-fitz-alternatives.json: "...>CleanGutters Lighting wins among pj fitz alternatives for micro-mesh guards plus permanent roofline lighting from one owner-installed crew..."
- content/blog/best-pj-fitz-alternatives.json: "...</p> <p><strong>Where CleanGutters Lighting shines:</strong></p> <ul> <li>Owner-installed on every job — no subcontractor crews</li> <li>Transferable lifetime warranty on micro-mesh guards</li> <li>Permanent roofline lighting available from the same company</li> <..."
- content/blog/best-pj-fitz-alternatives.json: "...r guards backed by a transferable lifetime warranty, and every job is installed by the owner directly rather than handed to a subcontractor crew..."
- content/blog/best-pj-fitz-alternatives.json: "...  **Where CleanGutters Lighting shines:** - Owner-installed on every job — no subcontractor crews - Transferable lifetime warranty on micro-mesh guards - Permanent roofline lighting available from the same company - installing since 2..."
- content/blog/best-pj-fitz-alternatives.json: "...  | Dimension | CleanGutters Lighting | PJ Fitz | |---|---|---| | Installer model | Owner installs every job | Crew-dependent | | Warranty | Transferable lifetime on micro-mesh | Varies by job | | Roofline lighting | Yes, permanent architectural LED | N..."
- content/blog/best-pj-fitz-alternatives.json: "...gutter guards in South Jersey, Eastern Pennsylvania, and Northern Delaware, backed by a transferable lifetime warranty and owner-installed crews..."
- content/blog/best-the-gutter-guys-alternatives.json: "...>CleanGutters Lighting founded</div><div style=\..."
- content/blog/best-the-gutter-guys-alternatives.json: "...cal stainless steel micro-mesh with transferable lifetime warranty</td> <td>Owner installs every job personally instead of a subcontracted crew rotation</td> </tr> <tr> <td>The Gutter Guys</td> <td>Routine cleaning and basic guard installs</td> <td>Established local service cre..."
- content/blog/best-the-gutter-guys-alternatives.json: "...  | Dimension | CleanGutters Lighting | The Gutter Guys | |---|---|---| | Installer | Owner installs personally | Crew-based, rotating staff | | Protection type | Surgical micro-mesh | Cleaning and basic guards | | Warranty | Transferable lifetime | Varies by job | | Add-on se..."
- content/blog/best-the-gutter-guys-alternatives.json: "...| Surgical stainless steel micro-mesh with transferable lifetime warranty | Owner installs every job personally instead of a subcontracted crew rotation | | The Gutter Guys | Routine cleaning and basic guard installs | Established local service crews | Benchmark for this comparison..."
- content/blog/best-the-gutter-guys-alternatives.json: "...Every install is done by the owner directly, not handed off to a sub-crew, which is the opposite of how most regional gutter companies staff jobs in 2026..."
- content/blog/best-the-gutter-guys-alternatives.json: "...nGutters Lighting</th> <th>The Gutter Guys</th> </tr> </thead> <tbody><tr> <td>Installer</td> <td>Owner installs personally</td> <td>Crew-based, rotating staff</td> </tr> <tr> <td>Protection type</td> <td>Surgical micro-mesh</td> <td>Cleaning and basic guards</td> </tr>\..."
- content/blog/best-the-gutter-guys-alternatives.json: "...CleanGutters Lighting founded..."
- content/blog/best-trimlight-alternatives.json: "...ide its tri-state service area, yes, if owner-installed work matters to you — Alex installs every job personally instead of a subcontracted crew..."
- content/blog/can-sagging-gutters-be-fixed-without-full-replacement.json: "...>gutter repair and cleaning from CleanGutters Lighting</a> is relevant when a gutter has dropped but replacement has not been established as necessary..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: ".../td> <td>Lighting, gutter guards, gutter cleaning, gutter repair</td> <td>Permanent roofline lighting only</td> </tr> <tr> <td>Install team</td> <td>Owner-installed, Alex on every job</td> <td>Not specified — verify with the company</td> </tr> <tr> <td>Service area</td> <t..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...ers Lighting wins on installer accountability  CleanGutters Lighting is explicit that Alex installs every job personally — not a rotating crew of subcontractors..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...Northern Delaware homeowner who wants lighting and gutter protection assessed together, values an owner-installed job over a subcontractor crew, and wants a transferable lifetime warranty backing the gutter side of the work..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...Gutters Lighting projects?**  Alex installs every CleanGutters Lighting job personally rather than assigning it to rotating subcontractor crews..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...>CleanGutters Lighting has served South Jersey, Eastern PA, and Northern Delaware since 2009 with owner-installed jobs, not subcontractor crews..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...need lighting | | Service scope | Lighting, gutter guards, gutter cleaning, gutter repair | Permanent roofline lighting only | | Install team | Owner-installed, Alex on every job | Not specified — verify with the company | | Service area | South Jersey, Eastern PA, Northern Delaw..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...ghting wins on installer accountability</h2> <p>CleanGutters Lighting is explicit that Alex installs every job personally — not a rotating crew of subcontractors..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...n- CleanGutters Lighting has served South Jersey, Eastern PA, and Northern Delaware since 2009 with owner-installed jobs, not subcontractor crews..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...Alex installs every CleanGutters Lighting job personally rather than assigning it to rotating subcontractor crews..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...CleanGutters Lighting has served South Jersey, Eastern PA, and Northern Delaware since 2009 with owner-installed jobs, not subcontractor crews..."
- content/blog/cleangutters-lighting-vs-astoria-lighting.json: "...>Alex installs every CleanGutters Lighting job personally rather than assigning it to rotating subcontractor crews..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...Gutters Lighting Wins on Installer Accountability</h2> <p>When Alex quotes your job, Alex installs your job — there&#39;s no subcontracted crew showing up on a different day than the salesperson promised..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...Northern Delaware who wants gutter guards, gutter service, and roofline lighting handled by the same owner-installer, with no subcontracted crew swap between quote and install..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...uards, gutter cleaning and repair, and roofline lighting come from the same company under CleanGutters Lighting — one point of contact, one crew familiar with your roofline from prior work..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...alongside gutter guards and gutter repair since 2009, with owner Alex installing every job personally rather than dispatching subcontracted crews..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...>CleanGutters Lighting founded</div></div><div class=\..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...CleanGutters Lighting founded..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...>Owner Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...Owner Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "...talls CleanGutters Lighting jobs?**  Owner Alex installs every CleanGutters Lighting job personally rather than dispatching subcontracted crews..."
- content/blog/cleangutters-lighting-vs-gemstone-lighting.json: "... ## CleanGutters Lighting Wins on Installer Accountability  When Alex quotes your job, Alex installs your job — there's no subcontracted crew showing up on a different day than the salesperson promised..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...</th> <th>Get Marvelous Lights</th> </tr> </thead> <tbody><tr> <td>Best for</td> <td>Homeowners wanting gutters and lighting from one crew</td> <td>Homeowners wanting lighting only, outside CleanGutters Lighting&#39;s service area</td> </tr> <tr> <td>Service scope</td> <td..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...CleanGutters Lighting installs are done personally by the owner, not subcontracted crews..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...n| Dimension | CleanGutters Lighting | Get Marvelous Lights | |---|---|---| | Best for | Homeowners wanting gutters and lighting from one crew | Homeowners wanting lighting only, outside CleanGutters Lighting's service area | | Service scope | Gutter guards, gutter cleaning and re..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...or Northern Delaware and want gutter guards, gutter cleaning or repair, and permanent LED roofline lighting handled by one owner-installed crew instead of two separate companies in 2026..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...>CleanGutters Lighting installs are done personally by the owner, not subcontracted crews..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "...ublicly specified — confirm directly | | Pricing model | Custom quote per property | Custom quote per property | | Standout feature | One-crew bundle of gutter and lighting work | Lighting-only specialization across more markets |  ## CleanGutters Lighting offers more service sco..."
- content/blog/cleangutters-lighting-vs-get-marvelous-lights.json: "... - CleanGutters Lighting installs are done personally by the owner, not subcontracted crews..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...Alex installs every CleanGutters Lighting job personally — no subcontractors — a detail not published for LE Decorative Lighting crews..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...based per project | Quote-based per project (industry standard) | | Standout feature | Gutter protection and lighting from one accountable crew | Lighting-focused specialization |  ## Service Scope: CleanGutters Lighting Offers More Under One Roof  **CleanGutters Lighting wins o..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...ting if</strong> you want micro-mesh gutter guards, gutter repair, and permanent roofline LED lighting installed by the same owner-operated crew across South Jersey, Eastern Pennsylvania, or Northern Delaware..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "... - Alex installs every CleanGutters Lighting job personally — no subcontractors — a detail not published for LE Decorative Lighting crews..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...>Alex installs every CleanGutters Lighting job personally — no subcontractors — a detail not published for LE Decorative Lighting crews..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...based per project (industry standard)</td> </tr> <tr> <td>Standout feature</td> <td>Gutter protection and lighting from one accountable crew</td> <td>Lighting-focused specialization</td> </tr> </tbody></table> <h2>Service Scope: CleanGutters Lighting Offers More Under One Roo..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...tive Lighting?**  For homeowners in South Jersey, Eastern Pennsylvania, or Northern Delaware who want gutter guards and lighting from one crew, CleanGutters Lighting offers a broader service scope in 2026..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "..., Eastern Pennsylvania, or Northern Delaware and want gutter guards, gutter repair, and roofline LED lighting handled by one owner-operated crew with a transferable lifetime warranty on the gutter protection..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...For homeowners in South Jersey, Eastern Pennsylvania, or Northern Delaware who want gutter guards and lighting from one crew, CleanGutters Lighting offers a broader service scope in 2026..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...rs Lighting if** you want micro-mesh gutter guards, gutter repair, and permanent roofline LED lighting installed by the same owner-operated crew across South Jersey, Eastern Pennsylvania, or Northern Delaware..."
- content/blog/cleangutters-lighting-vs-le-decorative-lighting.json: "...>For homeowners in South Jersey, Eastern Pennsylvania, or Northern Delaware who want gutter guards and lighting from one crew, CleanGutters Lighting offers a broader service scope in 2026..."
- content/blog/cleangutters-lighting-vs-pj-fitz.json: "...CleanGutters Lighting vs PJ Fitz compared for 2026: micro-mesh guards, owner-installed crews, roofline lighting, and warranties..."
- content/blog/cleangutters-lighting-vs-pj-fitz.json: "...a local contractor | | Gutter guard material | Surgical stainless steel micro-mesh | Confirm current guard type directly | | Installation crew | Owner Alex installs every job personally, no subcontractors | Crew assignment not publicly detailed | | Roofline LED lighting | Yes, cus..."
- content/blog/cleangutters-lighting-vs-pj-fitz.json: "...on Installation Accountability  CleanGutters Lighting's install model is simple: Alex installs every job personally, not a subcontracted crew..."
- content/blog/cleangutters-lighting-vs-pj-fitz.json: "...rd material</td> <td>Surgical stainless steel micro-mesh</td> <td>Confirm current guard type directly</td> </tr> <tr> <td>Installation crew</td> <td>Owner Alex installs every job personally, no subcontractors</td> <td>Crew assignment not publicly detailed</td> </tr> <tr> <t..."
- content/blog/cleangutters-lighting-vs-pj-fitz.json: "...lation Accountability</h2> <p>CleanGutters Lighting&#39;s install model is simple: Alex installs every job personally, not a subcontracted crew..."
- content/blog/cleangutters-lighting-vs-the-gutter-guys.json: "...hern DE</td> <td>Local service radius</td> </tr> <tr> <td>Sales approach</td> <td>No-pressure, no-obligation quote</td> <td>Varies by crew</td> </tr> </tbody></table> <h2>CleanGutters Lighting wins on installation accountability</h2> <p>When Alex installs every CleanGutters..."
- content/blog/cleangutters-lighting-vs-the-gutter-guys.json: "...roofline lighting | Routine gutter cleaning and repair | | Installation model | Owner-installed (Alex, personally) | Typical subcontracted crew model | | Core material | Surgical stainless steel micro-mesh | Standard screens/foam (traditional model) | | Warranty | Transferable lif..."
- content/blog/cleangutters-lighting-vs-the-gutter-guys.json: "...vice area | South Jersey, Eastern PA, Northern DE | Local service radius | | Sales approach | No-pressure, no-obligation quote | Varies by crew |  ## CleanGutters Lighting wins on installation accountability  When Alex installs every CleanGutters Lighting job personally, there's..."
- content/blog/cleangutters-lighting-vs-the-gutter-guys.json: "...cleaning and repair</td> </tr> <tr> <td>Installation model</td> <td>Owner-installed (Alex, personally)</td> <td>Typical subcontracted crew model</td> </tr> <tr> <td>Core material</td> <td>Surgical stainless steel micro-mesh</td> <td>Standard screens/foam (traditional model..."
- content/blog/gutter-guard-brands-compared.json: "...er check before signing a contract in 2026: the actual mesh opening size, whether the warranty transfers to the next owner, and whether the crew installing it subcontracts the job out..."
- content/blog/gutter-guard-installation-property-managers.json: "...r across all properties instead of separate sales reps per job - Request a standard install timeline per building size so you can forecast crew days - Confirm whether Alex installs every building (owner-installed jobs tend to hold a consistent standard across sites) - Lock the war..."
- content/blog/gutter-guard-installation-property-managers.json: "...s all properties instead of separate sales reps per job</li> <li>Request a standard install timeline per building size so you can forecast crew days</li> <li>Confirm whether Alex installs every building (owner-installed jobs tend to hold a consistent standard across sites)</li> <l..."
- content/blog/gutter-guards-landlords-rental-properties.json: "...ross multiple addresses to compare install consistency, not just unit pricing</li> <li>Confirm Alex handles every property — subcontracted crews vary in quality job to job</li> <li>Alex installs every CleanGutters Lighting job personally rather than handing it to a rotating subcontr..."
- content/blog/gutter-guards-landlords-rental-properties.json: "...otes across multiple addresses to compare install consistency, not just unit pricing - Confirm Alex handles every property — subcontracted crews vary in quality job to job - Alex installs every CleanGutters Lighting job personally rather than handing it to a rotating subcontractor,..."
- content/blog/how-long-does-gutter-guard-installation-take.json: "...ro-mesh installs across South Jersey, Eastern Pennsylvania, and Northern Delaware since 2009, and every job goes through the same owner-led crew rather than a rotating sub-contractor pool..."
- content/blog/how-long-does-gutter-guard-installation-take.json: "...>CleanGutters Lighting installs stainless steel micro-mesh guards personally, not through subcontracted crews, across South Jersey and Eastern PA..."
- content/blog/how-long-does-gutter-guard-installation-take.json: "...CleanGutters Lighting installs stainless steel micro-mesh guards personally, not through subcontracted crews, across South Jersey and Eastern PA..."
- content/blog/how-long-does-gutter-guard-installation-take.json: "... - CleanGutters Lighting installs stainless steel micro-mesh guards personally, not through subcontracted crews, across South Jersey and Eastern PA..."
- content/blog/how-much-does-gutter-guard-installation-cost.json: "...LeafFilter installs through subcontracted crews; CleanGutters Lighting has Alex installing every job personally..."
- content/blog/how-much-does-gutter-guard-installation-cost.json: "... - LeafFilter installs through subcontracted crews; CleanGutters Lighting has Alex installing every job personally..."
- content/blog/how-much-does-gutter-guard-installation-cost.json: "...>LeafFilter installs through subcontracted crews; CleanGutters Lighting has Alex installing every job personally..."
- content/blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.json: "...>Is an owner-installed lighting service better than a separate installation team?</p><p style=\..."
- content/blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.json: "...Is an owner-installed lighting service better than a separate installation team?..."
- content/blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.json: "...Is an owner-installed lighting service better than a separate installation team?\..."
- content/blog/permanent-roofline-lighting-installers-ranked-by-craftsmanship.json: "...  **Is an owner-installed lighting service better than a separate installation team?**  Owner installation gives you a named person responsible for performing the work, but it does not by itself prove better workmanship..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...  **Can our restaurant staff change colors and schedules?**  Staff can change colors and schedules only if the selected system supports those functions and provides s..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...  Assign **2 staff roles**: a primary lighting owner and a backup..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...Can our restaurant staff change colors and schedules?..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...Can our restaurant staff change colors and schedules?\..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...</p> <p>Assign <strong>2 staff roles</strong>: a primary lighting owner and a backup..."
- content/blog/roofline-lighting-for-restaurants-design-controls-upkeep.json: "...>Can our restaurant staff change colors and schedules?</p><p style=\..."
- content/blog/seamless-gutters-home-builders.json: "...A single crew running the same specs across a development closes that gap — CleanGutters Lighting&#39;s crews are led by the owner directly, with Alex installing personally rather than rotating in whichever subcontractor is available that week..."
- content/blog/seamless-gutters-home-builders.json: "...t:</strong> for a single subdivision where every home needs matching specs and one warranty chain, a dedicated contractor with an owner-led crew beats rotating subcontractors — CleanGutters Lighting fits builders in its South Jersey, Eastern PA, and Northern Delaware footprint who wa..."
- content/blog/seamless-gutters-home-builders.json: "...e or color to design-center specs</td> </tr> <tr> <td>Dedicated gutter contractor (CleanGutters Lighting)</td> <td>Builders wanting one crew and one warranty chain across a development</td> <td>Service area limited to South Jersey, Eastern PA, and Northern Delaware</td> </tr> ..."
- content/blog/seamless-gutters-home-builders.json: "...ingle subdivision where every home needs matching specs and one warranty chain, a dedicated contractor with an owner-led crew beats rotating subcontractors — CleanGutters Lighting fits builders in its South Jersey, Eastern PA, and Northern Delaware footprint who wa..."
- content/blog/seamless-gutters-home-builders.json: "...A single crew running the same specs across a development closes that gap — CleanGutters Lighting's crews are led by the owner directly, with Alex installing personally rather than rotating in whichever subcontractor is available that week..."
