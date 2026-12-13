# Independent re-audit 4: PR #23, commit 678b993 (branch cursor/local-gutter-guard-seo-2146)
Audited Sat Dec 12, 2026, about 8:20–9:05 PM ET. Read-only: I committed, pushed, merged and sent nothing.
Build: \`npm run build\` passed its own checks (133 towns kept, 64 removed, sitemap 186 URLs, no business geo). Committed dist/ matches the build (git status clean after building).

**Verdict: NOT CLEAN. 9 must-fix groups (about 75 edits, but 42 are one generator tagline and 7 are one CTA heading), 12 optional.**

## Part 1: reaudit3 items, verified in dist/
- **N1 fixed.** Independent first-match \`_redirects\` walker (re678/redir.py, 417 rules): 0 chains, 0 loops, 0 missing targets. Lines 5 and 8 now go to /gutters. The 7 early removed-town ".html" rules and the 4 dead duplicates are deleted. Root \`_redirects\` and \`_headers\` are byte-identical to the dist/ copies.
- **N2 fixed.** 0 hits for "See Gutter guards in", "neighbors are Gutter guards" or "Next door are Gutter guards". All in-prose links point at the right town pages: index → cherry-hill, mount-laurel, haddonfield, moorestown, voorhees, marlton, medford; gutters → haddonfield, moorestown, voorhees, marlton, medford; medford → marlton, mount-laurel; voorhees → cherry-hill, marlton. The prescribed index wording created a repeat (see M9).
- **N3 fixed.** The oelo page links once each to /lighting and /outdoor-lighting-security-nj.
- **N4 fixed (a–e).** 0 hits for "pay for themselves", "emergency room", "insurance angle" and "2–4 hours". The "Summer thunderstorms are common here" opener now appears once. The july page and the installer questions page both say "Most installs take one day".
- **N5 fixed.**
- **N6 fixed.** Questions now run 13 (financing) → 14 → 15 → 16 with no gap, and "promotions" has 0 hits site-wide.
- **N7 fixed.**
- **N8 fixed.** All 40 lines read "What we recommend in X: <type>, because …" with no "for X".
- **N9 fixed.** But the same page has a new contradiction (M7).
- **N10 fixed.** But other "maintenance-free" claims of the same kind remain (M1).
- **D1 applied.** "Gutterglove 40-year limited parts warranty, transferable to the next owner" appears on about 130 pages. gutters.html adds the receipt and 90-day claim conditions from the PDF, which is consistent. No page calls the parts warranty non-transferable. Three grammar breaks came from this swap (M6).
- **O1 fixed.** \`frame-src\` now includes https://td.doubleclick.net.
- **O2 fixed.**
- **O3 fixed.** "guards cut out most of the ladder cleanings" (44 pages).
- **O4 fixed** for all 7 listed lines.
- **O5 fixed.** Lindenwold now says houses, "including a house that is rented".
- **O6 fixed.** The Jersey Shore, Lancaster and Lehigh sentence on service-areas.html is gone. The page says "within about 50 miles".
- **O7:** see Part 5. Root files are stale, but evidence shows dist/ is what gets published.
- **O8:** not addressed. It was optional and isn't broken.
- **O9 fixed.** The reviews.html title is now "Reviews | 4.98-Star Rated from 47 Google Reviews".
- **O11 fixed.** "Look for: a lifetime workmanship warranty".

## Part 3 sweep: clean
- **Links and assets:** 0 broken internal links, 0 links to 301 sources, 0 missing images, JS or CSS.
- **Sitemap:** 186 URLs, all existing, indexable and matching their canonicals.
- **Headings and tags:** one H1 per page, no empty headings, tags balanced (bal.py: 0).
- **Titles and descriptions:** titles ≤60 and descriptions ≤155, all unique.
- **JSON-LD:** every block parses. No geo, foundingDate, streetAddress or postalCode. aggregateRating appears only on / and /reviews (4.98/47).
- **FAQ schema:** matches visible text. The one flag is the known faq.html spacing false positive.
- **Phone:** all tel: links go to 856-874-6640.
- **ZIP:** visible "08002" appears only in the served-ZIP lists (locations, services, cherry-hill).
- **Banned words:** 0 hits for "licensed", "LeafBlocker", "crew", "staff", "technician", "family-owned", "commercial" or "lifetime clog-free". The "founded" and "established" hits are town history.
- **Review quotes:** byte-identical to 1b73bfb (quotes1b: 11 pages, 0 changed, 0 new-only; q3: 0 altered).

## Part 4: North Wales conversion (unchanged in this diff; re-verified)
1. The inline \`window.cgLeadAds={value:150,currency:"USD",event:"north_wales_lead_submit",…}\` is set before \`<script src="js/lead-form.js">\`.
2. form#leadForm[data-lead-form] has required lf-name, lf-phone and lf-email fields.
3. lead-form.js line 26 checks every [required] field and shows "Please fill in every required field."
4. It then POSTs to cpbexrtitabqgrcfucbm.supabase.co/functions/v1/submit-lead. On \`body.success === true\` it calls \`window.cgLead\` (lines 61–62).
5. seo-tracking.js line 144 sets \`window.cgLead = recordLead\`. recordLead sends \`send_to "AW-18146670851/HZx0COTCwqocEIPygM1D"\` with \`value = cgLeadAds.value\` (150), plus a transaction_id.
6. gtag/js?id=AW-18146670851 loads async. Both JS files parse.
7. The page has no meta CSP. The _headers CSP allows everything this path needs:
   - script-src: googletagmanager, googleadservices, www.google.com, googleads.g.doubleclick.net
   - connect-src: the supabase endpoint, googleadservices, *.google.com, *.g.doubleclick.net
   - img-src: googleadservices, *.google.com, *.g.doubleclick.net
   - frame-src: googletagmanager, td.doubleclick.net

**Result: nothing blocks the conversion.**

## Part 5: how the site is published
- There is no netlify.toml, no .gitignore and no publish-dir setting in the repo.
- .bolt/memory.md says only "Publish is manual (user taps Publish in Bolt)".
- \`_headers\` and \`_redirects\` exist in both root and dist/, and they are identical. package.json "build" = \`node scripts/generate.mjs\`.
- **Live evidence:**
  - The live https://cleangutterslighting.com/ response carries "cache-status: Netlify Edge".
  - Its HTML equals origin/main **dist/index.html** except for the injected Bolt badge script (1 difference).
  - Against origin/main root index.html it has 3 differences (missing footer towns block and seo-tracking.js).
  - Conclusion: Bolt/Netlify publishes dist/.
- **Risk:** root-level HTML is stale. For example, root index.html has no HIC number and still contains "08002". It would only matter if the publish directory were ever switched to the root. Optional: delete the root copies or add a netlify.toml with \`publish = "dist"\`.

## MUST FIX

### M1. "Maintenance-free" and "no more cleaning" claims (same class as N10)
These contradict the site's own text: gutters.html says "No gutter guard is maintenance-free.", gutterglove-vs-leaffilter says "no guard should be sold as maintenance-free", and gutter-guard-installer-questions lists as a red flag: Claims "maintenance-free" (unrealistic).
- a. CTA heading "Ready for Maintenance-Free Gutters & Lighting?" appears on 7 pages: 4th-july-led-lighting-nj, blog, july-gutter-guard-install-nj, permanent-vs-traditional-lighting, reviews, services, summer-backyard-led-lighting. These are hand-written root/dist HTML, not the generator. → "Ready for Low-Maintenance Gutters & Lighting?"
- b. index.html hero: "Maintenance-free gutters across South Jersey, the Philadelphia area and Delaware" → "Low-maintenance gutters across South Jersey, the Philadelphia area and Delaware"
- c. 42 town pages (service card), from scripts/generate.mjs line 1821 and data/services.mjs line 6: "Professionally installed stainless micro-mesh gutter guards that keep gutters maintenance-free." → "Professionally installed stainless micro-mesh gutter guards that keep gutters close to maintenance-free."
- d. gutter-cleaning-vs-guards-cost.html: "Micro-mesh is the guard type that actually makes gutters maintenance-free." → "Micro-mesh is the guard type that comes closest to maintenance-free gutters."
- e. faq.html, visible text and FAQ JSON-LD: "Do I still need to clean my gutters with guards installed? No — that's the entire point. With micro-mesh gutter guards professionally installed, ladder cleanings become rare." → "Rarely. With micro-mesh gutter guards professionally installed, ladder cleanings become rare." Update both copies.
- f. service-areas.html: "Discover how affordable maintenance-free gutters can be" → "Discover how affordable low-maintenance gutters can be"
- g. blog/gutter-guards-vs-cleaning-south-jersey.html heading "1. Zero-Maintenance Filtration" → "1. Fine-Mesh Filtration"
- h. Three "eliminate gutter cleaning" lines:
  - top-5-gutter-guard-mistakes-nj-homeowners.html: "Permanent Oelo LED roofline lighting eliminates Christmas light installation ladder work — just like gutter guards eliminate gutter cleaning ladder work." → "…ladder work, just as gutter guards cut out most gutter-cleaning ladder work."
  - summer-backyard-led-lighting.html: "Together, gutter guards and permanent LED lighting eliminate the two biggest seasonal exterior chores: cleaning gutters and setting up/taking down holiday lights." → "Together, gutter guards and permanent LED lighting take most of the work out of the two biggest seasonal exterior chores: cleaning gutters and setting up/taking down holiday lights."
  - july-gutter-guard-install-nj.html: "Gutter guards — eliminate dangerous ladder-climbing for gutter cleaning, prevent water damage, and stop mosquito breeding in standing water" → "Gutter guards — cut out most ladder-climbing for gutter cleaning and help prevent water damage". This also drops the unsourced mosquito claim; the mosquito post was 301ed for the same reason.
- Keep the "close to maintenance-free" wording (types-of-gutter-guards, gutter-guards-cost, gutter-cleaning-vs-guards-cost FAQ). Fascia "maintenance-free aluminum" is fine.
- Build guard: fail on /maintenance-free/i unless preceded by "close to" or "No gutter guard is" or "not … sold as", outside fascia pages.

### M2. blog/gutter-guards-vs-cleaning-south-jersey.html: unsourced statistic and an ROI heading
- "Over 500,000 ladder-related injuries occur annually in the U.S." → Delete the sentence. The next sentence, "Installing a permanent, heavy-duty guard system ends dangerous climbs to clear wet, rotting sludge.", should become "A guard system cuts out most of the climbs to clear wet, rotting sludge."
- Heading "The Verdict: Long-Term ROI" → "The Verdict"

### M3. Remaining ROI and payback claims
- permanent-vs-traditional-lighting.html:
  - "You plan to stay in your home for 5+ years (the ROI math works much better the longer you stay)" → "You plan to stay in your home for several years"
  - "…permanent LED roofline lighting is the clear long-term winner: lower lifetime cost, zero annual maintenance, no ladder work, superior curb appeal…" → delete "lower lifetime cost, zero annual maintenance," so it reads "…the clear long-term winner: no ladder work, superior curb appeal…"
- pine-needles-gutters-micro-mesh-solution.html: "Best ROI for high-debris properties" → "Best fit for high-debris properties"

### M4. summer-backyard-led-lighting.html: invented testimonial with a statistic, and this batch made it read as real
- Now: "The Real-World Difference: What South Jersey Homeowners Say" / "Homeowners in Cherry Hill, Voorhees, Mount Laurel and Marlton describe the same change: "We use our backyard three times as much now. Before, we'd eat outside maybe once or twice a month. Now it's almost every night in summer. …"" followed by "The pattern is always the same: … People stop eating inside. Neighbors come over more often…"
- Before (4c727a6) it read "here's what we hear consistently:". It isn't a Google review and isn't in the 1b73bfb review set. The new wording attributes a made-up quote, with a "three times as much" figure, to named towns.
- → Delete the whole "The Real-World Difference" heading, the quote and the "The pattern is always the same…" paragraph. (quotes1b will report this blockquote as removed. That's intended; it isn't a customer review.)

### M5. permanent-lighting-holiday-transform.html: the O4 swap broke a list
- Under "The Problem with Traditional Holiday Lights … Temporary holiday lighting comes with significant challenges:" the first bullet is now "Most installs take one day, instead of a seasonal setup". That's a benefit of permanent lighting sitting in the problems list.
- → "Setup and takedown eat up time every season"

### M6. Warranty sentences broken by the D1 swap
- top-5-gutter-guard-mistakes-nj-homeowners.html: "Gutterglove offers a Gutterglove 40-year limited parts warranty, transferable to the next owner on its stainless steel micro-mesh guards." → "Gutterglove offers a 40-year limited parts warranty on its stainless steel micro-mesh guards, transferable to the next owner."
- index.html and services.html: "…plus Gutterglove 40-year limited parts warranty, transferable to the next owner on the LeafBlaster Pro micro-mesh." → "…plus the Gutterglove 40-year limited parts warranty on the LeafBlaster Pro micro-mesh, transferable to the next owner."
- 5 core town pages (haddonfield, marlton, medford, moorestown, voorhees; data/*-extra.mjs): "…and Gutterglove 40-year limited parts warranty, transferable to the next owner on the LeafBlaster Pro mesh." → "…and the Gutterglove 40-year limited parts warranty on the LeafBlaster Pro mesh, transferable to the next owner."
- 39 town pages (generate.mjs line 1428): "The mesh itself, Gutterglove's LeafBlaster Pro, has a Gutterglove 40-year limited parts warranty, transferable to the next owner." → "The mesh itself, Gutterglove's LeafBlaster Pro, has a 40-year limited parts warranty from Gutterglove, transferable to the next owner."
- Build guard: fail on /Gutterglove\W+(\w+\W+){0,4}Gutterglove 40/ and on /(plus|and) Gutterglove 40-year/.

### M7. service-areas/marlton-nj.html contradicts itself and repeats a town
- Paragraph 1: "Next door are Medford, Mount Laurel, and Voorhees. Cherry Hill is across the line; see Cherry Hill."
- Nearby-towns block: "Mount Laurel and Cherry Hill are the townships next door."
- → Change paragraph 1's second sentence to "Cherry Hill is across the county line." Keep the link on "Cherry Hill" and drop "; see Cherry Hill". Cherry Hill does border Evesham, so the nearby-towns sentence can stay.

### M8. Wrong "Next town over" towns
The link labels were changed in this batch, but the towns themselves were already wrong.
- service-areas/berkeley-township-nj.html: "Next town over? See Lakewood, NJ." Lakewood doesn't border Berkeley Township. → "Next town over? See Toms River, NJ." (/service-areas/toms-river-nj exists.)
- service-areas/carneys-point-nj.html: "Next town over? See Newark, DE." Newark is across the river, about 15 miles away. → "Next town over? See Penns Grove, NJ." (/service-areas/penns-grove-nj exists.)

### M9. Adjacent repeat "based in Cherry Hill … See Cherry Hill for"
- index.html: "We are based in Cherry Hill, NJ. See Cherry Hill for micro-mesh installation across the township, from Kingston Estates to Erlton." This was created by the N2 fix.
- service-areas/county/camden-county-nj.html (generate.mjs line 2002): "CleanGutters Lighting is based in Cherry Hill. See Cherry Hill for micro-mesh installation in Kingston Estates, Barclay Farm, Woodcrest, Erlton and the rest of the township."
- → "…See the Cherry Hill page for micro-mesh installation…" Keep the link on "Cherry Hill page".

## OPTIONAL
- **P1.** outdoor-lighting-security-nj.html still gives generic, unsourced security-lighting advice that has little to do with roofline LEDs: "Outdoor lighting is one of the most effective and underutilized home security measures", "5000K color temperature is most effective for security", "16-foot mounting height", "200+ lumens per fixture", "Motion sensors: … startling intruders". Consider trimming it to the roofline and visibility points.
- **P2.** 5-signs-gutters-need-guards.html fear lines: "Will definitely fail during 1-2+ inch storm", "Water damage is inevitable during summer storms", "overflowing gutters direct thousands of gallons down your walls". Soften to "can fail" and "risk water damage".
- **P3.** lighting.html states Oelo's own warranty terms: "Oelo offers 7 years when installed by an Authorized, Preferred or Platinum Dealer and 5 years for contractor and DIY installs". The terms are sourced to the manufacturer, and the page adds "Your written quote states which term applies." Confirm this fits the "no lighting warranty length" rule and Alex's Oelo dealer status.
- **P4.** LED life is framed two ways. faq.html says "approximately 34 years of 8-hour nightly use"; index and lighting say "about 22 years at 12 hours a night". The math agrees, but using the Oelo framing (22 years at 12 hours) everywhere is cleaner.
- **P5.** 4th-july-led-lighting-nj.html: "a lifetime of effortless celebrations" could be read as a lifetime claim on lighting. → "years of effortless celebrations".
- **P6.** 39 town pages, "Micro-mesh is the cover we fit here." / "We install micro-mesh on these roofs." as FAQ answers to "What is the best gutter guard…?" These are fine, just terse.
- **P7.** gutter-guard-installer-questions Q9: "Most installs take one day" sits as an unlabeled line between "Look for:" and "Question: What if installation takes longer?" Consider "Typical: most installs take one day".
- **P8.** _redirects: 36 trailing-slash duplicates such as \`/locations/cherry-hill-nj/gutter-cleaning/\` are shadowed by the same rule without the slash (Netlify normalizes trailing slashes) and point to the same target. They're dead but harmless.
- **P9.** Root-level stale HTML (see Part 5). Delete it, or add \`netlify.toml\` with \`publish = "dist"\`.
- **P10.** O8 from the last report is still open: about 51 town pages repeat one body sentence verbatim in a FAQ answer.
- **P11.** gutter-guards-vs-cleaning blog: "blocks everything down to roof grit, pine needles, and pests while accepting heavy rainfall loads without overflowing" is absolute. → "blocks roof grit, pine needles and leaves and handles heavy rain".
- **P12.** O10, the bulk town-page voice, was intentionally skipped and isn't flagged.

## Method
- **Pass 1 (scripts in /workspace/site-audit-dec12/re678/):**
  - blocks.py and diff.py against 4c727a6 (365 changed blocks, 114 new sentences). I read every new sentence, plus a reverse diff of every removed sentence to catch dangling text.
  - tech3.py: links, redirects-as-links, sitemap, canonicals, H1, titles and descriptions, images, JSON-LD, FAQ.
  - redir.py: new first-match _redirects walker.
  - bal.py, quotes1b.py, q3.py, claims.py, pat.py.
  - Visible-text JSON (vis2.py) with targeted sweeps: old strings, numbers and statistics, maintenance and ROI terms, warranty phrasing, banned staff and commercial words, far-away areas, discounts, within-page duplicate sentences, adjacent repeated nouns.
  - Link-target extraction for every rewritten town sentence.
  - North Wales HTML, JS and CSP read, and both JS files parsed with node.
  - Live-site fetch compared with origin/main root and dist.
- **Pass 2:** I re-checked every must-fix and optional quote above against the 678b993 visible text (all found verbatim) and counted pages per item by exact string.
- **False positives dropped:**
  - "ROI" inside other words (case-insensitive hits on lighting.html)
  - "founded" and "established" in town history
  - the "Commercial Township" place name
  - "Lancaster Avenue" and "Pike" street names
  - the "Atlantic City Railroad" history line
  - the faq.html FAQ spacing flag
  - "close to maintenance-free" wording
  - fascia aluminum "maintenance-free"
  - LeafFilter's own "lifetime, transferable … no-clog guarantee" (attributed to LeafFilter)
  - "100%" in "100% free inspections" and in a real review quote
