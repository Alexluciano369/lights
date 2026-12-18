import { mkdir, writeFile, readFile, readdir, stat, copyFile, rm } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { cities, REGION_NOTES, ECO_PROFILES } from "../data/cities.mjs";
import { services, serviceMap } from "../data/services.mjs";
import { testimonials } from "../data/testimonials.mjs";
import { counties, countyForTown } from "../data/counties.mjs";
import { townGuardPages } from "../data/town-guard-copy.mjs";
import { coreTownDetail } from "../data/core-town-detail.mjs";
import { extraTowns } from "../data/extra-towns.mjs";
import { extraTownGuardPages } from "../data/extra-town-copy.mjs";
import { newTowns } from "../data/new-towns.mjs";
import { moreTowns } from "../data/more-towns.mjs";
import { townFacts } from "../data/town-facts.mjs";
import { ZONES, zoneFor } from "../data/zones.mjs";
import { townRoofNotes } from "../data/town-roof-notes.mjs";
import { priorityTownExtra } from "../data/priority-town-extra.mjs";
import { CHERRY_HILL_SLUG, cherryHillNeighborhoods, cherryHillNeighborhoodCards, cherryHillSections, cherryHillFaqs, cherryHillAreaServed } from "../data/cherry-hill-extra.mjs";
import { MOUNT_LAUREL_SLUG, mountLaurelNeighborhoods, mountLaurelNeighborhoodCards, mountLaurelSections, mountLaurelFaqs, mountLaurelAreaServed } from "../data/mount-laurel-extra.mjs";
import { HADDONFIELD_SLUG, haddonfieldNeighborhoods, haddonfieldNeighborhoodCards, haddonfieldSections, haddonfieldFaqs, haddonfieldAreaServed } from "../data/haddonfield-extra.mjs";
import { MOORESTOWN_SLUG, moorestownNeighborhoods, moorestownNeighborhoodCards, moorestownSections, moorestownFaqs, moorestownAreaServed } from "../data/moorestown-extra.mjs";
import { MARLTON_SLUG, marltonNeighborhoods, marltonNeighborhoodCards, marltonSections, marltonFaqs, marltonAreaServed } from "../data/marlton-extra.mjs";
import { MEDFORD_SLUG, medfordNeighborhoods, medfordNeighborhoodCards, medfordSections, medfordFaqs, medfordAreaServed } from "../data/medford-extra.mjs";
import { VOORHEES_SLUG, voorheesNeighborhoods, voorheesNeighborhoodCards, voorheesSections, voorheesFaqs, voorheesAreaServed } from "../data/voorhees-extra.mjs";

const guardCopy = { ...townGuardPages, ...extraTownGuardPages };

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "dist");

const SKIP_TOP = new Set([
  "dist",
  "node_modules",
  "scripts",
  "data",
  ".github",
  "supabase",
  ".env",
  ".env.example",
  ".bolt",
  ".git",
  "package.json",
  "package-lock.json",
  "serve.json",
  "README.md",
]);

async function copyTree(src, dst) {
  const entries = await readdir(src, { withFileTypes: true });
  await mkdir(dst, { recursive: true });
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) {
      await copyTree(from, to);
    } else if (entry.isFile()) {
      await copyFile(from, to);
    }
  }
}

async function copyStaticAssets() {
  const entries = await readdir(ROOT, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_TOP.has(entry.name) || entry.name === "site-health-report.json") continue;
    const from = join(ROOT, entry.name);
    const to = join(OUT, entry.name);
    if (entry.isDirectory()) {
      await copyTree(from, to);
    } else if (entry.isFile()) {
      await copyFile(from, to);
    }
  }
}

function placeFromServiceAreaSlug(slug) {
  const parts = slug.split("-");
  const state = parts.pop().toUpperCase();
  const smallWords = new Set(["of", "the"]);
  const city = parts
    .map((part, index) => smallWords.has(part) && index > 0 ? part : part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return `${city}, ${state}`;
}

function addServiceAreasNavLink(html) {
  let target = null;
  for (const m of html.matchAll(/<nav\b([^>]*)>[\s\S]*?<\/nav>/gi)) {
    if (!/breadcrumb/i.test(m[1])) {
      target = m;
      break;
    }
  }
  target ??= html.match(/<div class="nav">[\s\S]*?<\/div>/);
  if (!target || /href="\/locations"/.test(target[0])) return html;
  let block = target[0];
  if (/<a href="\/?service-areas"/.test(block)) {
    block = block.replace(/<a href="\/?service-areas"/, '<a href="/locations"');
  } else if (/class="nav-link">Outdoor Lighting<\/a>/.test(block)) {
    block = block.replace(/class="nav-link">Outdoor Lighting<\/a>/, (m) => `${m} <a href="/locations" class="nav-link">Service Areas</a>`);
  } else {
    const reviews = block.match(/<a href="\/?reviews(?:\.html)?"([^>]*)>/);
    if (!reviews) return html;
    const sep = block.includes("&nbsp;") ? " &nbsp; " : " ";
    block = block.replace(reviews[0], () => `<a href="/locations"${reviews[1]}>Service Areas</a>${sep}${reviews[0]}`);
  }
  return html.slice(0, target.index) + block + html.slice(target.index + target[0].length);
}

function addNjHicToFooter(html) {
  const found = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
  if (found && found[0].includes(NJ_HIC_REG)) return html;
  if (!found) {
    if (html.includes(NJ_HIC_REG)) return html;
    return html.replace(
      /<\/body>/i,
      `<footer class="footer"><p class="footer-hic" style="margin:0;padding:1rem;text-align:center;font-size:.85rem">${NJ_HIC_FOOTER_TEXT} · Cherry Hill, NJ · <a href="tel:${PHONE_TEL}">${PHONE}</a></p></footer></body>`
    );
  }
  let foot = found[0];
  const legalSpan = "<span>Cherry Hill, NJ</span>";
  const oldLegalSpan = "<span>Cherry Hill, NJ 08002</span>";
  if (foot.includes(oldLegalSpan)) foot = foot.replaceAll(oldLegalSpan, legalSpan);
  if (foot.includes(legalSpan) && !foot.includes(`<span>${NJ_HIC_FOOTER_TEXT}</span>`)) {
    foot = foot.replace(legalSpan, `${legalSpan} <span>${NJ_HIC_FOOTER_TEXT}</span>`);
  } else if (/856-874-6640<\/a>/.test(foot)) {
    foot = foot.replace(/(856-874-6640<\/a>)/, `$1 · ${NJ_HIC_FOOTER_TEXT}`);
  } else {
    foot = foot.replace(/<\/footer>$/i, `<p class="footer-hic" style="margin-top:.6rem;text-align:center;font-size:.85rem">${NJ_HIC_FOOTER_TEXT} · Cherry Hill, NJ · <a href="tel:${PHONE_TEL}">${PHONE}</a></p></footer>`);
  }
  return html.replace(found[0], () => foot);
}

function addNjHicBadge(html, rel) {
  if (html.includes(NJ_HIC_BADGE)) return html;
  const citySlug = (rel.match(/^service-areas\/([^/]+)\.html$/) || [])[1];
  const wants = rel === "index.html" || rel === "gutters.html" || cities.some((c) => c.slug === citySlug);
  if (!wants) return html;
  if (rel === "index.html" || rel === "gutters.html") {
    if (!/<div class="hero-badge">/.test(html)) return html;
    return html.replace(
      /(<div class="hero-badge">[\s\S]*?<\/div>)/,
      `$1<p class="hic-trust" style="margin:.35rem 0 1rem;font-weight:700;color:#fff">${NJ_HIC_BADGE}</p>`
    );
  }
  return html.replace(
    /(<p class="hero-rating">Free on-site estimate &middot; owner-installed since \d{4}<\/p>)/,
    `$1<p class="hero-rating">${NJ_HIC_BADGE}</p>`
  );
}

function addFooterLinks(html) {
  const found = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
  if (!found || found[0].includes("footer-towns")) return html;
  let foot = found[0];
  if (/<h4>Company<\/h4>/.test(foot)) {
    if (!/href="\/locations"/.test(foot)) foot = foot.replace(/<h4>Company<\/h4>\s*<ul[^>]*>/, (m) => `${m}<li><a href="/locations">Service Areas</a></li>`);
    foot = foot.replace('<div class="legal">', () => `${footerTownList({ onDark: true })}<div class="legal">`);
  } else {
    const links = foot.match(/<div class="footer-links"[^>]*>[\s\S]*?<\/div>/);
    if (!links) return html;
    let block = links[0];
    if (!/href="\/locations"/.test(block)) block = block.replace(/<\/div>$/, ' <a href="/locations" class="footer-link">Service Areas</a></div>');
    foot = foot.replace(links[0], () => block + footerTownList({ linkClass: "footer-link" }));
  }
  return html.replace(found[0], () => foot);
}

function sameBizGeo(lat, lng) {
  return Math.abs(Number(lat) - BIZ_GEO.lat) < 0.00015 && Math.abs(Number(lng) - BIZ_GEO.lng) < 0.00015;
}

function showsPublishedRating(html) {
  const visible = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  return /4\.98/.test(visible) && /(?:from\s+47\b|47\s+Google reviews|47\s+reviews)/i.test(visible);
}

function areaPlaceKept(place) {
  if (!place || typeof place !== "object" || Array.isArray(place)) return true;
  const name = typeof place.name === "string" ? place.name.trim() : "";
  if (!name) return true;
  if (/maryland/i.test(name)) return false;
  if (DROPPED_TOWNS.some((town) => name === town.name || name === `${town.name}, ${town.state}`)) return false;
  const county = name.match(/^(.+), ([A-Z]{2})$/);
  if (county && /County$/i.test(county[1])) {
    return KEPT_TOWNS.some((town) => town.county === county[1] && town.state === county[2]);
  }
  return true;
}

function sanitizeLd(node, keepRating) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((item) => sanitizeLd(item, keepRating));
    return;
  }
  if (node.address && typeof node.address === "object" && !Array.isArray(node.address)) delete node.address.streetAddress;
  // Service-area business with a hidden address: no business coordinates, and 2009 is not the LLC founding year.
  if (node.geo) delete node.geo;
  if ("foundingDate" in node) delete node.foundingDate;
  if (!keepRating && node.aggregateRating) delete node.aggregateRating;
  if (typeof node.telephone === "string" && node.telephone.replace(/\D/g, "").endsWith("8568746640")) node.telephone = "+1-856-874-6640";
  if (node.priceRange === "$") node.priceRange = "$$";
  if (node.postalCode) delete node.postalCode;
  if (node.credentialCategory === "license") node.credentialCategory = "registration";
  if (Array.isArray(node.areaServed)) node.areaServed = node.areaServed.filter(areaPlaceKept);
  else if (node.areaServed && !areaPlaceKept(node.areaServed)) delete node.areaServed;
  const types = [].concat(node["@type"] || []);
  const isBusiness = types.some((type) => type === "LocalBusiness" || type === "HomeAndConstructionBusiness");
  const isCanonicalBusiness = node["@id"] === `${SITE}/#business`;
  if ((isCanonicalBusiness || (isBusiness && node.address)) && !node.hasCredential) node.hasCredential = NJ_HIC_CREDENTIAL;
  for (const value of Object.values(node)) sanitizeLd(value, keepRating);
}

// The owner installs the work. Published copy must not describe a crew, technicians, or employees.
function rewriteStaffLanguage(text) {
  let s = String(text);
  const pairs = [
    [/no mystery crew/gi, "no one else showing up"],
    [/completed by our own crew/gi, "completed by the owner"],
    [/See real installs by our own crew/gi, "See real installs by the owner"],
    [/our own crew/gi, "the owner"],
    [/by our crew/gi, "by the owner"],
    [/Owner-installed, local crew/gi, "Owner-installed"],
    [/local crew/gi, "the owner"],
    [/we'll route the closest crew/gi, "we'll come to you"],
    [/we&#39;ll route the closest crew/gi, "we&#39;ll come to you"],
    [/closest crew/gi, "visit"],
    [/same crew rotation/gi, "same days"],
    [/The same crew also covers/g, "Alex also covers"],
    [/the same crew also covers/gi, "Alex also covers"],
    [/There is no second crew\.?/g, "Alex installs it himself."],
    [/There is not a second crew\.?/g, "Alex installs it himself."],
    [/no second crew/gi, "Alex installs it himself"],
    [/a second crew/gi, "someone who had not seen the roof"],
    [/a later crew/gi, "someone who had not measured it"],
    [/the crew that serves them is the owner/gi, "Alex installs those houses himself"],
    [/trained technicians/gi, "the owner"],
    [/our technicians are trained to walk-avoid/gi, "we stay off"],
    [/our technicians/gi, "we"],
    [/one crew, not two/gi, "one person, not two companies"],
    [/our team of [a-z]+/gi, "we"],
    [/the owner, employees, or a subcontractor/gi, "the owner or a subcontractor"],
    [/its own employees/gi, "its own people"],
    [/uses employees, subcontractors, or both/gi, "uses its own people, subcontractors, or both"],
    [/\bour employees\b/gi, "us"],
    [/\bemployees\b/gi, "people"],
  ];
  for (const [re, to] of pairs) s = s.replace(re, to);
  return s.replace(/[ \t]{2,}/g, " ");
}

// Runs on every built HTML file. Drops residential street addresses, per-town business
// coordinates, and links to town or location URLs this build no longer publishes.
function sentenceKey(text) {
  return text.replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/g, "");
}
// Drops a second copy of a long sentence from ordinary paragraphs and list items.
// Headings, forms, reviews, FAQ answers and footers are left alone, and a sentence
// that the FAQ still needs is removed from the body so the answer stays intact.
function dedupeCopyRegion(region, seen) {
  return region.replace(/<(p|li)\b([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, inner) => {
    if (/review/i.test(attrs) || /What we recommend in/i.test(inner)) return full;
    const pieces = inner.split(/(<[^>]+>)/);
    let changed = false;
    const nextInner = pieces
      .map((piece) => {
        if (piece.startsWith("<")) return piece;
        const bits = piece.split(/(?<=[.!?])\s+/);
        const kept = [];
        for (const bit of bits) {
          const key = sentenceKey(bit);
          if (key.length < 40) {
            kept.push(bit);
            continue;
          }
          if (seen.has(key)) {
            changed = true;
            continue;
          }
          seen.add(key);
          kept.push(bit);
        }
        return kept.join(" ").replace(/[ ]{2,}/g, " ");
      })
      .join("");
    if (!changed) return full;
    if (!nextInner.replace(/<[^>]+>/g, "").trim()) return "";
    return `<${tag}${attrs}>${nextInner.replace(/^\s+|\s+$/g, "")}</${tag}>`;
  });
}
function dedupeRepeatedSentences(html) {
  const protectedRe = /<(?:script|style|h[1-6]|form|footer|blockquote|details)\b[\s\S]*?<\/(?:script|style|h[1-6]|form|footer|blockquote|details)>|<div\b[^>]*\bclass="[^"]*\bpseo-faq-item\b[^"]*"[^>]*>[\s\S]*?<\/div>|<article\b[^>]*\bclass="[^"]*\breview\b[^"]*"[\s\S]*?<\/article>|<p\b[^>]*\bclass="[^"]*\breview-text\b[^"]*"[\s\S]*?<\/p>/gi;
  const seen = new Set();
  for (const block of html.matchAll(/<(?:details|h[1-6])\b[\s\S]*?<\/(?:details|h[1-6])>|<div\b[^>]*\bclass="[^"]*\bpseo-faq-item\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi)) {
    for (const bit of block[0].replace(/<[^>]+>/g, " ").split(/(?<=[.!?])\s+/)) {
      const key = sentenceKey(bit);
      if (key.length >= 40) seen.add(key);
    }
  }
  let out = "";
  let last = 0;
  for (const match of html.matchAll(protectedRe)) {
    out += dedupeCopyRegion(html.slice(last, match.index), seen);
    out += match[0];
    last = match.index + match[0].length;
  }
  return out + dedupeCopyRegion(html.slice(last), seen);
}

function retargetDeadContactLinks(html) {
  if (/id=["']contact["']/i.test(html)) return html;
  return html.replace(/href=(["'])#contact\1/gi, "href=$1/#contact$1");
}

function sanitizePublishedHtml(html) {
  const keepRating = showsPublishedRating(html);
  html = rewriteStaffLanguage(html);
  html = retargetDeadContactLinks(html);
  html = dedupeRepeatedSentences(html);
  html = html.replace(/<div>\s*<h3>(?:(?!<\/h3>)[\s\S])*<\/h3>\s*<div class="town-links">\s*<\/div>\s*<\/div>/gi, "");
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (full, json) => {
    try {
      const data = JSON.parse(json);
      const before = JSON.stringify(data);
      sanitizeLd(data, keepRating);
      if (JSON.stringify(data) === before) return full;
      return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
    } catch {
      return full;
    }
  });
  html = html.replace(/<span itemprop="streetAddress">[^<]*<\/span>,\s*/gi, "");
  html = html.replace(/132 Cherry Parke,\s*/g, "");
  html = html.replace(/<meta name="geo\.position" content="([^"]*)">\s*/gi, (full, val) => {
    const [lat, lng] = val.split(";");
    return sameBizGeo(lat, lng) ? full : "";
  });
  html = html.replace(/<meta name="ICBM" content="([^"]*)">\s*/gi, (full, val) => {
    const [lat, lng] = val.split(",");
    return sameBizGeo(lat, lng) ? full : "";
  });
  html = html.replace(/<a\b[^>]*href="(?:https:\/\/cleangutterslighting\.com)?\/?service-areas\/([a-z0-9-]+)(?:\.html)?"[^>]*>([\s\S]*?)<\/a>/gi, (full, slug, inner) => {
    if (!DROPPED_SLUGS.has(slug)) return full;
    const label = inner.replace(/<[^>]+>/g, "").trim();
    if (/gutter guards in /i.test(label) || /class="chip"/i.test(full) || /display:\s*(inline-)?block/i.test(full) || /^[^,]{1,40},\s*[A-Z]{2}$/.test(label)) return "";
    return inner;
  });
  html = html.replace(/<a\b([^>]*?)href="(?:https:\/\/cleangutterslighting\.com)?\/locations\/[a-z0-9-]+\/(gutter-cleaning|seamless-gutters|permanent-outdoor-lighting)(?:\.html|\/)?"([^>]*)>([\s\S]*?)<\/a>/gi, (full, pre, service, post, inner) => {
    const dest = service === "permanent-outdoor-lighting" ? "/lighting" : `/${service}`;
    return `<a${pre} href="${dest}"${post}>${inner}</a>`;
  });
  return html;
}

async function stripDroppedTownsFromHealthReport() {
  for (const file of [join(OUT, "site-health-report.json"), join(ROOT, "site-health-report.json")]) {
    if (!existsSync(file)) continue;
    const data = JSON.parse(await readFile(file, "utf8"));
    const mentionsDropped = (value) => DROPPED_SLUGS.size && [...DROPPED_SLUGS].some((slug) => String(value || "").includes(`/service-areas/${slug}`));
    let removed = 0;
    for (const key of Object.keys(data)) {
      if (!Array.isArray(data[key])) continue;
      const next = data[key].filter((item) => {
        const blob = typeof item === "string" ? item : JSON.stringify(item);
        return !mentionsDropped(blob);
      });
      removed += data[key].length - next.length;
      data[key] = next;
    }
    if (removed) await writeFile(file, JSON.stringify(data, null, 2) + "\n");
  }
}

async function rewritePublishedText(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      await rewritePublishedText(abs);
      continue;
    }
    if (!entry.isFile() || !/\.(json|txt|md)$/i.test(entry.name)) continue;
    const text = await readFile(abs, "utf8");
    const next = rewriteStaffLanguage(text);
    if (next !== text) await writeFile(abs, next, "utf8");
  }
}

async function postProcessHtmlTree(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      await postProcessHtmlTree(abs);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;

    let html = await readFile(abs, "utf8");
    html = sanitizePublishedHtml(html);
    html = html.replaceAll("G-XXXXXXXXXX", "G-E7NG44429T");
    html = html.replaceAll('href="/gutter-guards"', 'href="/gutters"');
    html = html.replaceAll('"url":"https://cleangutterslighting.com/gutter-guards"', '"url":"https://cleangutterslighting.com/gutters"');
    const rel = relative(OUT, abs).replaceAll("\\", "/");
    const cityMatch = rel.match(/^service-areas\/([^/]+)\.html$/);

    if (rel !== "north-wales-pa-gutter-guards.html") {
      html = addServiceAreasNavLink(html);
      html = addFooterLinks(html);
    }
    html = addNjHicBadge(html, rel);
    html = addNjHicToFooter(html);

    if (cityMatch && countyForTown.has(cityMatch[1]) && !html.includes("/service-areas/county/")) {
      const county = countyForTown.get(cityMatch[1]);
      html = html.replace(/<\/main>/i, () => `<p style="text-align:center;padding:1rem 1rem 2rem"><a href="/service-areas/county/${county.slug}">More gutter services across ${county.name}, ${county.state} &rarr;</a></p></main>`);
    }

    if (cityMatch && !/href="\/gutters"[^>]*>[^<]*gutter guard installation/i.test(html)) {
      html = html.replace(/<\/main>/i, () => `<p style="text-align:center;padding:0 1rem 1.5rem">Alex handles <a href="/gutters">gutter guard installation</a> himself and writes the estimate after an on-site inspection.</p></main>`);
    }

    if (cityMatch && !cities.some((c) => c.slug === cityMatch[1])) {
      // Titles and descriptions stay as written in the source file.
      // Today's generator was replacing them with generic "Gutter Services" titles.
      if (!/<link[^>]+rel=["']icon["']/i.test(html)) {
        html = html.replace(/<\/head>/i, '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png"></head>');
      }
      if (!/<meta[^>]+property=["']og:image["']/i.test(html)) {
        html = html.replace(/<\/head>/i, '<meta property="og:image" content="https://cleangutterslighting.com/hero-friendly-gutter-protection.webp"><meta property="og:image:alt" content="Owner-installed micro-mesh gutter protection on a local home"><meta name="twitter:card" content="summary_large_image"></head>');
      }
    } else if (rel === "service-areas.html") {
      const title = `Gutter Guard Service Areas | ${KEPT_TOWNS.length} NJ, PA & DE Towns`;
      const description = `Micro-mesh gutter guards in ${KEPT_TOWNS.length} towns within 50 miles of Cherry Hill. South Jersey, Philadelphia, Southeastern PA and Delaware. Call 856-874-6640.`;
      if (title.length > 60) throw new Error(`Service areas title is ${title.length} characters`);
      if (description.length > 160) throw new Error(`Service areas description is ${description.length} characters`);
      html = html.replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`);
      html = html.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="${description}">`);
    }

    if (!html.includes('/js/seo-tracking.js')) {
      html = html.replace(/<\/body>/i, '<script src="/js/seo-tracking.js" defer></script></body>');
    }
    await writeFile(abs, html, "utf8");
  }
}
const SITE = "https://cleangutterslighting.com";
const PHONE = "856-874-6640";
const PHONE_TEL = "8568746640";
const PHONE_INTL = "+1-856-874-6640";
const EMAIL = "cleangutters2008@gmail.com";
const FOUNDING_DATE = "2009";
const BIZ_NAME = "CleanGutters Lighting";
const BIZ_ADDR = { city: "Cherry Hill", region: "NJ", postal: "08002", country: "US" };
const BIZ_GEO = { lat: 39.9346, lng: -75.0307 };
const NJ_HIC_REG = "13VH14394100";
const NJ_HIC_FOOTER_TEXT = `NJ HIC #${NJ_HIC_REG}`;
const NJ_HIC_BADGE = `NJ Registered Home Improvement Contractor #${NJ_HIC_REG} &middot; Fully Insured`;
const NJ_HIC_CREDENTIAL = {
  "@type": "EducationalOccupationalCredential",
  credentialCategory: "registration",
  identifier: NJ_HIC_REG,
  name: "New Jersey Home Improvement Contractor registration",
  recognizedBy: { "@type": "GovernmentOrganization", name: "New Jersey Division of Consumer Affairs" },
};
const SOCIAL_PROFILES = [
  "https://www.facebook.com/profile.php?id=61583698254672",
  "https://www.instagram.com/cleangutterslighting/",
  "https://www.youtube.com/channel/UCdbhqMl4A5IMt_QVyYfrdtg",
  "https://www.tiktok.com/@cleangutterslighting",
];
const HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], open: "07:30", close: "18:00" },
  { days: ["Saturday"], open: "08:00", close: "15:00" },
];

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const truncateWords = (value, max = 150) => {
  const text = String(value ?? "").trim();
  if (text.length <= max) return text;
  const slice = text.slice(0, max + 1);
  const boundary = slice.lastIndexOf(" ");
  return `${slice.slice(0, boundary > 0 ? boundary : max).replace(/[\s,;:—-]+$/g, "")}.`;
};

const interp = (tpl, ctx) =>
  String(tpl ?? "").replace(/{{\s*(\w+)\s*}}/g, (_, k) => ctx[k] ?? "");

async function write(rel, content) {
  const abs = resolve(OUT, rel);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content, "utf8");
}

// Netlify answers /a/b from a/b.html directly; a/b/index.html would add a trailing-slash redirect.
async function writePage(path, content) {
  await rm(resolve(OUT, path, "index.html"), { force: true });
  await write(`${path}.html`, content);
  return `/${path}.html /${path} 301!`;
}

function localBusinessSchema(city, canonical) {
  const openingHoursSpecification = HOURS.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.open,
    closes: h.close,
  }));
  const areaServed = city
    ? {
        "@type": "City",
        name: `${city.name}, ${city.state}`,
        containedInPlace: city.county
          ? { "@type": "AdministrativeArea", name: `${city.county}, ${city.stateFull}` }
          : undefined,
        address: {
          "@type": "PostalAddress",
          addressLocality: city.name,
          addressRegion: city.state,
          addressCountry: "US",
        },
      }
    : cities.map((c) => ({
        "@type": "City",
        name: `${c.name}, ${c.state}`,
        address: { "@type": "PostalAddress", addressLocality: c.name, addressRegion: c.state, addressCountry: "US" },
      }));
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": SITE + "/#business",
    name: BIZ_NAME,
    description: "Professionally installed micro-mesh gutter guards, gutter cleaning, seamless gutters and permanent LED roofline lighting across South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware.",
    keywords: "gutter guards, gutter guard installation, micro mesh gutter guards, gutter guards near me, gutter cleaning, seamless gutters, permanent outdoor lighting",
    url: SITE,
    telephone: PHONE_INTL,
    email: EMAIL,
    priceRange: "$$",
    hasCredential: NJ_HIC_CREDENTIAL,
    image: SITE + "/logo.png",
    logo: SITE + "/logo.png",
    address: {
      "@type": "PostalAddress",
      addressLocality: BIZ_ADDR.city,
      addressRegion: BIZ_ADDR.region,
      addressCountry: BIZ_ADDR.country,
    },
    openingHoursSpecification,
    areaServed,
    sameAs: SOCIAL_PROFILES,
    ...(canonical ? { mainEntityOfPage: canonical } : {}),
  };
}

function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.item,
    })),
  };
}

function serviceSchema(service, city, canonical) {
  const stypes = Array.isArray(service.serviceTypes) ? service.serviceTypes : [service.shortName];
  const areaServed = city
    ? {
        "@type": "City",
        name: `${city.name}, ${city.state}`,
        ...(city.county
          ? { containedInPlace: { "@type": "AdministrativeArea", name: `${city.county}, ${city.stateFull}` } }
          : {}),
        address: { "@type": "PostalAddress", addressLocality: city.name, addressRegion: city.state, addressCountry: "US" },
      }
    : cities.map((c) => ({
        "@type": "City",
        name: `${c.name}, ${c.state}`,
        address: { "@type": "PostalAddress", addressLocality: c.name, addressRegion: c.state, addressCountry: "US" },
      }));
  const catalogItems = city
    ? services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.shortName },
        url: s.slug === "gutter-guards" ? `${SITE}/service-areas/${city.slug}` : `${SITE}/${s.slug === "permanent-outdoor-lighting" ? "lighting" : s.slug}`,
      }))
    : services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.shortName },
        url: `${SITE}/${s.slug === "gutter-guards" ? "gutter-guards" : s.slug}`,
      }));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: city ? `${service.name} in ${city.name}, ${city.state}` : service.name,
    description: city
      ? `${service.tagline} Serving ${city.name}, ${city.state}${city.county ? ` and the ${city.county} area` : " and surrounding neighborhoods"}.`
      : service.tagline,
    serviceType: stypes,
    keywords: service.keywordFocus,
    provider: {
      "@id": SITE + "/#business",
      "@type": "HomeAndConstructionBusiness",
      name: BIZ_NAME,
      telephone: PHONE_INTL,
      priceRange: "$$",
    },
    areaServed,
    url: canonical,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: city ? `${service.shortName} offers in ${city.name}` : `${service.shortName} offers`,
      itemListElement: catalogItems,
    },
  };
}

function faqSchema(faqs, ctx) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: interp(f.q, ctx),
      acceptedAnswer: { "@type": "Answer", text: interp(f.a, ctx) },
    })),
  };
}

const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;

// Single source of truth for the site's Content-Security-Policy.
// Google hosts follow https://developers.google.com/tag-platform/security/guides/csp
// (Google Analytics + Google Ads conversion sections).
const CSP =
  "default-src 'self'; " +
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://ccleangutters.agents.runlobster.com https://bolt.new https://app.trysoro.com https://www.googleadservices.com https://www.google.com https://googleads.g.doubleclick.net; " +
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://app.trysoro.com; " +
  "img-src 'self' data: blob: https://images.pexels.com https://cleangutterslighting-prod.netlify.app https://gwvckixiegkllthleuyt.supabase.co https://www.google-analytics.com https://www.googletagmanager.com https://img.youtube.com https://i.ytimg.com https://app.trysoro.com https://*.google-analytics.com https://*.g.doubleclick.net https://googleads.g.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com https://www.google.com https://*.google.com; " +
  "font-src 'self' data: https://fonts.gstatic.com https://app.trysoro.com; " +
  "connect-src 'self' https://cpbexrtitabqgrcfucbm.supabase.co https://formsubmit.co https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://ccleangutters.agents.runlobster.com https://app.trysoro.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://googleads.g.doubleclick.net https://ad.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com https://www.google.com https://*.google.com; " +
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://app.trysoro.com https://www.googletagmanager.com; " +
  "object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";

function head({ title, description, canonical, ogImage, jsonLdBlocks, geo }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1e3a5f">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:site_name" content="${esc(BIZ_NAME)}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
${geo ? `<meta name="geo.region" content="US-${esc(geo.state)}">
<meta name="geo.placename" content="${esc(geo.name)}, ${esc(geo.stateFull)}">
<meta name="geo.position" content="${geo.lat};${geo.lng}">
<meta name="ICBM" content="${geo.lat}, ${geo.lng}">` : ""}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" as="image" href="/inner-hero-mobile.webp" type="image/webp" media="(max-width: 767px)" fetchpriority="high">
<link rel="preload" as="image" href="/inner-hero-desktop.webp" type="image/webp" media="(min-width: 768px)" fetchpriority="high">
<link rel="stylesheet" href="/styles.css">
${jsonLdBlocks.join("\n")}
</head>
<body>
<a href="#main" class="skip-link">Skip to main content</a>`;
}

function header() {
  return `<header class="site-header">
<div class="bar">
<a href="/" class="brand" aria-label="${esc(BIZ_NAME)} home">
<picture><source srcset="/logo.webp" type="image/webp"><img src="/logo2.png" alt="${esc(BIZ_NAME)} logo" width="52" height="40"></picture>
<span class="brand-name"><span class="clean">CleanGutters</span> <span class="lighting">Lighting</span></span>
</a>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu</button>
<nav id="primary-nav" class="primary-nav" aria-label="Primary">
<a href="/">Home</a>
<a href="/gutters">Gutter Guards</a>
<a href="/lighting">Outdoor Lighting</a>
<a href="/gutter-services">Services</a>
<a href="/locations">Service Areas</a>
<a href="/reviews">Reviews</a>
<a href="/blog">Blog</a>
</nav>
<a href="tel:${PHONE_TEL}" class="header-cta" aria-label="Call ${PHONE}">Call ${PHONE}</a>
</div>
</header>`;
}

function breadcrumbs(items) {
  return `<div class="container"><nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items
    .map((it, i, arr) =>
      i === arr.length - 1
        ? `<li aria-current="page">${esc(it.name)}</li>`
        : `<li><a href="${esc(it.href)}">${esc(it.name)}</a></li>`
    )
    .join("")}</ol></nav></div>`;
}

function townReviews(city) {
  const name = city.name.toLowerCase();
  return testimonials.filter((t) => t.city.toLowerCase().startsWith(name));
}

function reviewsFor(citySlug, serviceSlug) {
  const city = testimonials.filter((t) => t.city.toLowerCase().startsWith(cities.find((c) => c.slug === citySlug).name.toLowerCase()));
  const svc = serviceSlug ? testimonials.filter((t) => t.service === serviceSlug) : [];
  const pool = [...city, ...svc, ...testimonials].filter((v, i, a) => a.indexOf(v) === i);
  return pool.slice(0, 3);
}

function reviewGrid(list) {
  return `<div class="review-grid">${list
    .map(
      (t) => `<article class="review"><div class="stars" aria-label="${t.rating} out of 5">${"\u2605".repeat(t.rating)}</div><p>"${esc(t.body)}"</p><p class="who"><strong>${esc(t.name)}</strong> &middot; Google review</p></article>`
    )
    .join("")}</div>`;
}

function benefitGrid(list) {
  return `<div class="benefits">${list
    .map(
      (b, i) => `<div class="benefit"><span class="icon" aria-hidden="true">${i + 1}</span><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p></div>`
    )
    .join("")}</div>`;
}

function faqBlock(faqs, ctx) {
  return `<div class="faq">${faqs
    .map(
      (f) => `<details><summary>${esc(interp(f.q, ctx))}</summary><p>${esc(interp(f.a, ctx))}</p></details>`
    )
    .join("")}</div>`;
}

function quoteForm({ city, service, heading = "Get your free estimate", sub = "Straight quote from the owner. No pressure, no upsell." }) {
  const preSelectedService = service ? service.slug : "";
  const cityFull = city ? `${city.name}, ${city.state}` : "";
  return `<form class="quote-card" data-lead-form ${city ? `data-city="${esc(city.slug)}"` : ""} ${service ? `data-service="${esc(service.slug)}"` : ""} novalidate>
<h2>${esc(heading)}</h2>
<p class="sub">${esc(sub)}</p>
<div class="form-row grid-2">
<div class="form-field"><label for="lf-name">Your name</label><input id="lf-name" name="name" type="text" autocomplete="name" maxlength="200" required></div>
<div class="form-field"><label for="lf-phone">Phone</label><input id="lf-phone" name="phone" type="tel" autocomplete="tel" maxlength="50" required></div>
</div>
<div class="form-row grid-2">
<div class="form-field"><label for="lf-email">Email</label><input id="lf-email" name="email" type="email" autocomplete="email" maxlength="320" required></div>
<div class="form-field"><label for="lf-address">Address / city</label><input id="lf-address" name="address" type="text" autocomplete="street-address" maxlength="300" value="${esc(cityFull)}"></div>
</div>
<div class="form-row">
<div class="form-field"><label for="lf-service">Service</label>
<select id="lf-service" name="service" required>
<option value="">Select a service</option>
${services
  .map((s) => `<option value="${esc(s.slug)}" ${s.slug === preSelectedService ? "selected" : ""}>${esc(s.shortName)}</option>`)
  .join("")}
</select></div>
</div>
<div class="form-row">
<div class="form-field"><label for="lf-message">Anything we should know?</label><textarea id="lf-message" name="message" rows="3" maxlength="5000" placeholder="Rooflines, timeline, questions..."></textarea></div>
</div>
<button class="btn btn-primary" type="submit" style="margin-top: 1rem; width: 100%;">Get my free estimate</button>
<p class="form-status" role="status" aria-live="polite"></p>
</form>`;
}

function footerTownList({ linkClass = "", onDark = false } = {}) {
  const cls = linkClass ? ` class="${linkClass}"` : "";
  return `<div class="footer-towns" style="max-width:1100px;margin:1.5rem auto 1rem;padding:0 1rem;text-align:center;line-height:1.9"><strong${onDark ? ' style="color:#fff"' : ""}>Gutter Guards by Town:</strong> ${cities
    .map((c) => `<a href="/service-areas/${c.slug}"${cls}>${esc(c.name)}, ${esc(c.state)}</a>`)
    .join(" &middot; ")}</div>`;
}

function footer() {
  return `<footer class="footer">
<div class="container">
<div class="grid">
<div>
<h2>${esc(BIZ_NAME)}</h2>
<p>Owner-installed micro-mesh gutter guards since 2009. Gutter cleaning, seamless gutters and permanent LED roofline lighting. Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware.</p>
<p style="margin-top:0.75rem"><a href="tel:${PHONE_TEL}" style="color:#ffd700;font-weight:800">${PHONE}</a></p>
<p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
</div>
<div>
<h2>Services</h2>
<ul style="list-style:none;display:grid;gap:0.4rem">
${services.map((s) => `<li><a href="/${s.slug === "permanent-outdoor-lighting" ? "lighting" : s.slug === "gutter-guards" ? "gutters" : s.slug}">${esc(s.shortName)}</a></li>`).join("")}
</ul>
</div>
<div>
<h2>Top Service Areas</h2>
<ul style="list-style:none;display:grid;gap:0.4rem">
${cities.slice(0, 8).map((c) => `<li><a href="/service-areas/${c.slug}">${esc(c.name)}, ${esc(c.state)}</a></li>`).join("")}
<li><a href="/service-areas">View all</a></li>
</ul>
</div>
<div>
<h2>Company</h2>
<ul style="list-style:none;display:grid;gap:0.4rem">
<li><a href="/gutters">Gutter Guards</a></li>
<li><a href="/locations">Service Areas</a></li>
<li><a href="/reviews">Reviews</a></li>
<li><a href="/faq">FAQ</a></li>
<li><a href="/blog">Blog</a></li>
<li><a href="/privacy">Privacy</a></li>
<li><a href="/terms">Terms</a></li>
</ul>
</div>
</div>
${footerTownList({ onDark: true })}
<div class="legal">
<span>&copy; 2026 ${esc(BIZ_NAME)}</span>
<span>Cherry Hill, NJ</span>
<span>${NJ_HIC_FOOTER_TEXT}</span>
</div>
</div>
</footer>
<a href="tel:${PHONE_TEL}" class="sticky-call" aria-label="Call ${PHONE}">Call ${PHONE}</a>
<script src="/js/lead-form.js" defer></script>
</body></html>`;
}

function ecoContext(city) {
  const p = ECO_PROFILES[city.region] || ECO_PROFILES.wooded;
  const ctx = {
    cityName: city.name,
    state: city.state,
    stateFull: city.stateFull,
    countyName: city.county || `the ${city.name} area`,
  };
  return `<section class="section"><div class="container">
<p class="eyebrow">${esc(p.label)} &middot; ${esc(city.name)}, ${esc(city.state)}</p>
<h2>Why ${esc(city.name)} Homes Face Unique Gutter Challenges</h2>
${p.paragraphs.map((para) => `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(interp(para, ctx))}</p>`).join("")}
<div class="benefit-grid" style="margin-top:1.5rem">
${p.features.map((f) => `<article class="benefit-card"><h3>${esc(interp(f.title, ctx))}</h3><p>${esc(interp(f.body, ctx))}</p></article>`).join("")}
</div>
<p style="max-width:75ch;margin-top:1.25rem;color:var(--brand-navy)"><strong>Recommended for ${esc(city.name)}:</strong> ${esc(interp(p.solution, ctx))} <a href="/gutters" style="color:var(--brand-navy);font-weight:600;text-decoration:underline">Gutter guard installation in ${esc(city.name)} &rarr;</a></p>
</div></section>`;
}

function localCityFaqs(city, service) {
  const p = ECO_PROFILES[city.region] || ECO_PROFILES.wooded;
  const stateCode = city.state;
  const countyName = city.county || `the ${city.name} area`;
  return [
    {
      q: `Why do standard gutter screens fail against ${city.name}'s tree canopy?`,
      a: `${p.challenge} In ${city.name}, ${stateCode}, that is why we install 316 stainless micro-mesh instead of a slotted screen or foam insert.`,
    },
    {
      q: `How do freeze-thaw cycles and winter weather in ${countyName} affect micro-mesh guards?`,
      a: `${countyName} sees repeated freeze-thaw cycles from December through March. Rigid 316 stainless micro-mesh, mounted on a powder-coated aluminum sub-frame, does not warp, sag, or crack under ice load — the reason we install stainless micro-mesh on ${city.name} homes rather than pop-in plastic or foam inserts.`,
    },
    {
      q: `Do you provide same-day estimates and installation in ${city.name}, ${stateCode}?`,
      a: `Yes. Free written estimates in ${city.name}, ${stateCode} are typically delivered the same day you call, and gutter cleaning can often be scheduled the same day before noon. ${service ? `${service.shortName} installs` : "Gutter guard, seamless gutter, and permanent lighting installs"} in ${city.name} are usually booked within 3–7 business days. Call ${PHONE} to lock in a slot.`,
    },
  ];
}

function serviceCityPage(city, service) {
  const canonical = `${SITE}/locations/${city.slug}/${service.slug}`;
  const isGuards = service.slug === "gutter-guards";
  const title = isGuards
    ? `Gutter Guards in ${city.name}, ${city.state} | CleanGutters`
    : `${service.shortName} | ${city.name}, ${city.state}`;
  const description = isGuards
    ? truncateWords(`Micro-mesh gutter guards in ${city.name}, ${city.state}. Owner-installed with a transferable lifetime warranty. Free estimate: ${PHONE}.`)
    : truncateWords(`${service.tagline} Serving ${city.name}, ${city.state}. Free written estimate: ${PHONE}.`);
  const ogImage = `${SITE}/${city.hero}`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/service-areas", item: `${SITE}/service-areas` },
    { name: `${city.name}, ${city.state}`, href: `/service-areas/${city.slug}`, item: `${SITE}/service-areas/${city.slug}` },
    { name: service.shortName, href: canonical, item: canonical },
  ];
  const ctx = { cityName: city.name, state: city.state, stateFull: city.stateFull };
  const regionNote = REGION_NOTES[city.region] || REGION_NOTES.wooded;
  const nearby = (city.nearbyTowns || []).slice(0, 4);
  const nearbyText = nearby.length ? nearby.join(", ") : "";
  const localFaqs = localCityFaqs(city, service);
  const combinedFaqs = [...service.faqs, ...localFaqs];
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(city, canonical)),
    jsonLd(serviceSchema(service, city, canonical)),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(combinedFaqs, ctx)),
  ];
  const reviews = reviewsFor(city.slug, service.slug);
  const otherServices = services.filter((s) => s.slug !== service.slug);

  const html =
    head({ title, description, canonical, ogImage, jsonLdBlocks, geo: city }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero"><div class="container">
<div>
<p class="eyebrow">${esc(service.shortName)} &middot; ${esc(city.name)}, ${esc(city.state)}</p>
<h1>${isGuards ? `Gutter Guard Installation in ${esc(city.name)}, ${esc(city.state)}` : `${esc(service.name)} in ${esc(city.name)}, ${esc(city.state)}`}</h1>
<p class="lead">${esc(service.heroPitch)} ${esc(city.climate)}</p>
<div class="badges">
<span class="badge">Owner-installed since ${FOUNDING_DATE}</span>
<span class="badge">Lifetime workmanship warranty</span>
<span class="badge">Free written estimate</span>
</div>
<div class="cta-row">
<a href="#quote" class="btn btn-primary">Get free estimate</a>
<a href="tel:${PHONE_TEL}" class="btn btn-outline">Call ${PHONE}</a>
</div>
</div>
<div id="quote">${quoteForm({ city, service, heading: `Free ${service.shortName} quote in ${city.name}` })}</div>
</div></section>` +
    `<section class="trust-strip"><div class="container row"><span><strong>${countyForTown.has(city.slug) ? `<a href="/service-areas/county/${countyForTown.get(city.slug).slug}" style="color:inherit;text-decoration:underline">${esc(city.county)}</a>` : esc(city.county || city.stateFull)}</strong>${city.county ? ` &middot; ${esc(city.stateFull)}` : ""}</span><span><strong>Zip codes:</strong> ${city.zips.map((z) => esc(z)).join(", ")}</span><span><strong>Neighborhoods:</strong> ${city.neighborhoods.slice(0, 3).map((n) => esc(n)).join(", ")}</span>${nearbyText ? `<span><strong>Also near:</strong> ${esc(nearbyText)}</span>` : ""}</div></section>` +
    `<main id="main">
${ecoContext(city)}
${nearbyText ? `<section class="section"><div class="container"><p style="max-width:75ch">Alex also works nearby in <strong>${esc(nearbyText)}</strong> most weeks, so ${esc(city.county || city.stateFull)} homeowners get the same pricing and scheduling on ${esc(service.shortName.toLowerCase())} projects.</p></div></section>` : ""}

<section class="section section-alt"><div class="container">
<p class="eyebrow">Why ${esc(city.name)} homeowners choose us</p>
<h2>${esc(service.shortName)} built for ${esc(city.stateFull)}</h2>
${benefitGrid(service.benefits.map((b) => ({ ...b, title: interp(b.title, ctx), body: interp(b.body, ctx) })))}
</div></section>

<section class="section section-alt"><div class="container split">
<div>
<p class="eyebrow">Our ${esc(city.name)} process</p>
<h2>How ${esc(service.shortName.toLowerCase())} works, step by step</h2>
<ol style="margin-top:1rem;padding-left:1.25rem;display:grid;gap:0.6rem">
${service.process.map((p) => `<li>${esc(p)}</li>`).join("")}
</ol>
<div class="cta-row" style="margin-top:1.5rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="#quote" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Get a written estimate</a>
</div>
</div>
<div>
<img src="/${city.hero}" alt="${esc(city.heroAlt)}" width="900" height="600" loading="lazy" decoding="async">
</div>
</div></section>

<section class="section"><div class="container">
<p class="eyebrow">Google reviews</p>
<h2>What our customers say on Google</h2>
${reviewGrid(reviews)}
</div></section>

<section class="section section-alt"><div class="container">
<p class="eyebrow">${esc(service.shortName)} FAQ</p>
<h2>Everything ${esc(city.name)} homeowners ask us</h2>
${faqBlock(combinedFaqs, ctx)}
</div></section>

<section class="section"><div class="container">
<p class="eyebrow">Other ${esc(city.name)} services</p>
<h2>Also serving ${esc(city.name)} with</h2>
<div class="service-grid">
${otherServices
  .map(
    (s) => `<article class="service-card"><h3>${esc(s.shortName)}</h3><p>${esc(s.tagline)}</p><a class="link" href="${s.slug === "gutter-guards" ? `/service-areas/${city.slug}` : `/locations/${city.slug}/${s.slug}`}">${esc(s.slug === "gutter-guards" ? `Gutter guards in ${city.name}` : `${s.shortName} in ${city.name}`)} &rarr;</a></article>`
  )
  .join("")}
</div>
</div></section>

<section class="section section-alt"><div class="container split">
<div>
<h2>Firm ${esc(service.shortName.toLowerCase())} quote in ${esc(city.name)}, ${esc(city.state)}</h2>
<p>Every ${esc(service.shortName.toLowerCase())} estimate in ${esc(city.name)} is free and delivered in writing before any work starts. We cover every zip code from ${esc(city.zips[0])} to ${esc(city.zips[city.zips.length - 1])}, and every neighborhood from ${esc(city.neighborhoods[0])} to ${esc(city.neighborhoods[city.neighborhoods.length - 1])}.</p>
<div class="cta-row" style="margin-top:1rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="mailto:${EMAIL}" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Email us</a>
</div>
</div>
<div>${quoteForm({ city, service, heading: `Book my ${service.shortName} estimate` })}</div>
</div></section>
</main>` +
    footer();
  return html;
}

const JOB_PAIRS = {
  1: {
    before: { src: "/gutter-guard-before-leaf-filled-gutter-1.jpg", w: 900, h: 1200, alt: "Open gutter packed with leaves before gutter guard installation" },
    after: { src: "/gutter-guard-after-micro-mesh-installed-same-roofline-1.jpg", w: 676, h: 1200, alt: "Same roofline after micro-mesh gutter guards were installed by CleanGutters Lighting" },
    sameRoofline: true,
  },
  2: {
    before: { src: "/gutter-before-clogged-with-leaves-and-debris-2.jpg", w: 900, h: 1200, alt: "Gutter clogged with leaves and sticks that cause overflow" },
    after: { src: "/gutter-after-leafblaster-pro-micro-mesh-guard-2.jpg", w: 900, h: 1200, alt: "Stainless micro-mesh gutter guard installed on a home" },
  },
  3: {
    before: { src: "/gutter-before-open-gutter-fall-leaves-3.jpg", w: 900, h: 1200, alt: "Unprotected gutter collecting fall leaves" },
    after: { src: "/gutter-after-micro-mesh-guard-installed-home-3.jpg", w: 900, h: 1200, alt: "Micro-mesh gutter guard installed along the gutter line of a home" },
  },
};

const JOB_GRID = [
  { src: "/micro-mesh-gutter-guard-close-up-stainless-steel.jpg", w: 900, h: 1200, alt: "Close-up of stainless-steel micro-mesh gutter guard on a roofline" },
  { src: "/installer-holding-leafblaster-pro-micro-mesh-gutter-guard.jpg", w: 900, h: 1200, alt: "Installer holding a section of stainless micro-mesh gutter guard" },
  { src: "/micro-mesh-gutter-guard-installed-roofline-close-up.jpg", w: 900, h: 1200, alt: "Micro-mesh gutter guard installed over a window with clean gutter line" },
  { src: "/gutter-guard-installed-over-backyard-deck.jpg", w: 900, h: 1200, alt: "Gutter guards installed above a backyard deck so leaves stay out" },
  { src: "/gutter-guard-installed-tree-lined-home.jpg", w: 900, h: 1200, alt: "Gutter guard installed on a home surrounded by mature trees" },
];

const PAIR_FOR = {
  "cherry-hill-nj": 1,
  "mount-laurel-nj": 1,
  "moorestown-nj": 1,
  "voorhees-nj": 2,
  "marlton-nj": 3,
  "haddonfield-nj": 3,
  "medford-nj": 2,
  "philadelphia-pa": 3,
  "bensalem-pa": 2,
  "wilmington-de": 3,
  "princeton-nj": 2,
  "toms-river-nj": 3,
};

function pairForTown(slug) {
  if (PAIR_FOR[slug]) return PAIR_FOR[slug];
  let hash = 0;
  for (const ch of slug) hash = (hash + ch.charCodeAt(0)) % 3;
  return hash + 1;
}

function jobImg(photo) {
  return `<img src="${photo.src}" alt="${esc(photo.alt)}" width="${photo.w}" height="${photo.h}" loading="lazy" decoding="async">`;
}

// ---------------------------------------------------------------------------
// Town gutter guard pages (/service-areas/{slug}). Rebuilt Dec 9, 2026.
// Keyword direction (Google Ads Keyword Planner, NJ+PA+DE): "gutter guards" 5,400/mo,
// "gutter guard installation" 880, "micro mesh gutter guards" 720. Brand names
// (LeafBlaster Pro 70, Gutterglove 30) appear once per page, in the warranty note.
// No ratings, review counts, job counts or license/insurance wording on these pages.
// ---------------------------------------------------------------------------

const ALL_TOWNS = (() => {
  const seen = new Set();
  const out = [];
  for (const t of [...cities, ...extraTowns, ...newTowns, ...moreTowns]) {
    if (seen.has(t.slug)) continue;
    seen.add(t.slug);
    out.push(t);
  }
  return out;
})();
const TOWN_BY_SLUG = new Map(ALL_TOWNS.map((t) => [t.slug, t]));
const TOWN_BY_NAME = new Map(ALL_TOWNS.map((t) => [t.name.toLowerCase(), t]));

function hashSlug(slug, salt = "") {
  let h = 2166136261;
  for (const ch of salt + slug) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}
const pick = (arr, slug, salt) => arr[hashSlug(slug, salt) % arr.length];

function milesBetween(a, b) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

// Delaware and South Jersey are only connected by the Delaware Memorial Bridge,
// so straight-line distance across the bay would list towns that are a long drive apart.
const DE_MEMORIAL_BRIDGE = { lat: 39.689, lng: -75.519 };
function driveMiles(a, b) {
  const pair = [a.state, b.state].sort().join("-");
  if (pair === "DE-NJ") return milesBetween(a, DE_MEMORIAL_BRIDGE) + milesBetween(DE_MEMORIAL_BRIDGE, b);
  return milesBetween(a, b);
}

// Distance rule: great-circle miles from Cherry Hill, NJ.
// Origin is BIZ_GEO (39.9346, -75.0307), the Cherry Hill point already used on this site.
// Formula is milesBetween (haversine, earth radius 3958.8 statute miles).
// A town page is kept when that distance is 50.0 miles or less, and dropped when it is greater.
const MAX_SERVICE_MILES = 50;
const KEPT_TOWNS = ALL_TOWNS.filter((t) => typeof t.lat === "number" && typeof t.lng === "number" && milesBetween(BIZ_GEO, t) <= MAX_SERVICE_MILES);
const DROPPED_TOWNS = ALL_TOWNS.filter((t) => !KEPT_TOWNS.includes(t));
const KEPT_SLUGS = new Set(KEPT_TOWNS.map((t) => t.slug));
const DROPPED_SLUGS = new Set(DROPPED_TOWNS.map((t) => t.slug));
function nearestKeptTown(city) {
  let best = null;
  let bestD = Infinity;
  for (const t of KEPT_TOWNS) {
    const d = milesBetween(city, t);
    if (d < bestD - 1e-9 || (Math.abs(d - bestD) <= 1e-9 && (!best || t.slug < best.slug))) {
      best = t;
      bestD = d;
    }
  }
  return best;
}
const LOCATION_SERVICE_DEST = {
  "gutter-cleaning": "/gutter-cleaning",
  "seamless-gutters": "/seamless-gutters",
  "permanent-outdoor-lighting": "/lighting",
};
// Core-town detail fields often restate the intro paragraphs. Drop sentences that mostly repeat one already on the page.
function dedupeAgainst(extra, base) {
  const words = (t) => new Set(String(t).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3));
  const split = (t) => String(t).split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
  const seen = base.flatMap(split).map(words);
  const out = [];
  for (const para of extra) {
    const kept = split(para).filter((sent) => {
      const w = words(sent);
      if (w.size === 0) return false;
      const dup = seen.some((b) => { let i = 0; for (const x of w) if (b.has(x)) i++; return i / w.size >= 0.4; });
      if (!dup) seen.push(w);
      return !dup;
    });
    if (kept.length) out.push(kept.join(" "));
  }
  return out;
}

function nearestTowns(city, n = 6) {
  return KEPT_TOWNS.filter((t) => t.slug !== city.slug && t.lat && t.lng)
    .map((t) => ({ t, d: driveMiles(city, t) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.t);
}

// Sentences in older copy that talked about the website itself rather than the town.
const META_SENTENCE = /County is the county\.|are the landmarks\.|is the center people name\.|\bpage\b|is not written as|is written as|written from|\bpins?\b(?! oak)|shows up in searches|is not an? [A-Z][\w'-]*( [A-Z][\w'-]*)* (house|roof|address)|not a roof|landmark, not|describe a downspout|\bsheet\b(?!s over)|copy an? [A-Z][\w-]* note|separate notes|follows the ladder|follows (the inspection|repairs)\.|community name the caller|\bplaces (both|the old|Rockville)|is the address|the address he|writes (the|that) address|writes the [A-Z][\w ]* side|estimate names the address|is in the habit|not a citywide figure|Alex measures the one he is on|He measures each side\.|He will not\.|He traces that tie-in\.|He checks miters\.|He installs (it|that guard) himself\.|Call 856-874-6640\.?$|wants to see which stoop|another person reading a note|is the name on the (?:mailbox|mail)\b|is the county on the paperwork\b|is the name people use\.?$|is the named (?:lakes?|creeks?|trails?)\b/;
const SHORT_HE = /^(He|Alex) \w+( \w+){0,3}\.$/;
function stripFillerSentences(text) {
  const parts = String(text || "").split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
  return parts
    .filter((s) => !/is the name on the (?:mailbox|mail)\b|is the county on the paperwork\b|is the name people use\.?$|is the named (?:lakes?|creeks?|trails?)\b/.test(s))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

// Sentences the old broad "measurement" filter was hiding. These are filler, not the
// install step "Free on-site assessment and roof pitch measurement".
const JUNK_MEASUREMENT_SENTENCES = new Set([
  "a glasgow appointment does not lend its measurements to a dutch neck house",
  "their measurements stay on their own jobs",
  "a willingboro roof is a separate measurement on a separate day",
  "a wider parkside front and a tight east camden row keep separate measurements",
  "access near the busier roads is planned with the measurements",
  "a house by ash park and a house in the historic district are both coatesville, and they are not the same measurement",
  "freeland and perkiomen bridge are the same modern borough and still not the same measurement when the houses differ",
  "there is no later visit by someone else to reinterpret a measurement taken on a valley or a rear eave tucked into the pines",
  "calling both streets one florence gutter problem is how a measurement goes wrong before anyone climbs",
  "they are not a measurement he copies from one volunteer fire company district to the next",
  "buckingham is not given a furlong measurement either",
  "a havertown roof and a house on the bryn mawr side of the township are not the same measurement",
  "they are not a measurement of the gutter",
  "kenwood and lakeside do not share a measurement",
  "a levels house with three inside corners and a downtown house with one short front are both on that calendar only as separate measurements",
  "the ranch eaves are a different measurement, usually one long front run",
  "southampton is the more open neighbor and not these measurements",
  "a merchantville-edge house does not inherit a river-side measurement",
  "how do western section inside corners change the measurement versus littlebrook",
  "that is history, not a measurement",
  "a salem visit does not pick up their measurements on the way out of town",
  "the house still gets its own measurements",
  "paoli is not given a chesterbrook measurement",
  "none of those is a west chester measurement with the name changed",
  "thorofare, colonial manor, crown point road, and the river lots are all in the township, and they are not one eave with one measurement",
  "it is not a measurement we copy from one park section to the next",
  "they are not a measurement alex copies from one side of the cdp to the other",
  "a highlands house with a long eave and a smaller trolley square roof need different measurements and different access",
  "each roof keeps its own measurement",
  "lower makefield setbacks and a main street roof are different climbs, and 19067 does not make them one measurement",
  "a house on the millville side of that line is not given a vineland measurement",
  "palermo is not given a strathmere measurement",
]);
function isJunkMeasurementSentence(sentence) {
  const key = String(sentence).replace(/\s+/g, " ").trim().replace(/[.!?]+$/g, "").toLowerCase();
  return JUNK_MEASUREMENT_SENTENCES.has(key);
}

const AUDIT_DELETE_SENTENCES = new Set(
  JSON.parse(readFileSync(new URL("../data/audit-delete-sentences.json", import.meta.url), "utf8")).map((s) =>
    String(s).replace(/\s+/g, " ").trim().replace(/[.!?]+$/g, "").toLowerCase()
  )
);
function isAuditDeleteSentence(sentence) {
  const key = String(sentence).replace(/\s+/g, " ").trim().replace(/[.!?]+$/g, "").toLowerCase();
  if (AUDIT_DELETE_SENTENCES.has(key)) return true;
  if (/sits in (?:hardwood|pine-and-oak) country$/i.test(key)) return true;
  for (const junk of AUDIT_DELETE_SENTENCES) {
    if (junk.length > 40 && key.startsWith(junk)) return true;
  }
  return false;
}
function softenShopWording(text) {
  return String(text)
    .replace(/Proximity to the shop changes the drive\.?\s*/gi, "")
    .replace(/Our shop is in Cherry Hill/gi, "Alex is based in Cherry Hill")
    .replace(/our Cherry Hill shop/gi, "Cherry Hill")
    .replace(/the shop in Cherry Hill/gi, "Cherry Hill")
    .replace(/\bour shop\b/gi, "Cherry Hill")
    .replace(/\bthe shop\b/gi, "Cherry Hill");
}

function cleanCopy(text) {
  const parts = softenShopWording(text).split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
  return parts
    .filter((s) => !META_SENTENCE.test(s) && !SHORT_HE.test(s.trim()) && !isJunkMeasurementSentence(s) && !isAuditDeleteSentence(s))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function townCopyFor(city) {
  if (city.lead && city.paragraphs) return { lead: city.lead, paragraphs: city.paragraphs, faqs: city.faqs || [] };
  const base = guardCopy[city.slug];
  if (!base) throw new Error(`Missing town guard copy for ${city.slug}`);
  return base;
}

const KIND_LABEL = {
  township: "township",
  borough: "borough",
  city: "city",
  town: "town",
  village: "village",
  "census-designated place": "community",
  "unincorporated community": "community",
};

function townFactsLine(city) {
  const f = townFacts[city.slug] || {};
  const kind = KIND_LABEL[f.kind] || "community";
  const county = city.county ? `${city.county}, ${city.stateFull}` : city.stateFull;
  const pop = f.pop2020 ? `, with about ${f.pop2020.toLocaleString("en-US")} residents in the 2020 Census` : "";
  const seat = f.countySeat ? ` It is the seat of ${city.county}.` : "";
  return `${city.name} is a ${kind} in ${county}${pop}.${seat}`;
}

function scheduleLine(city, miles) {
  const m = Math.round(miles / 5) * 5 || 5;
  if (miles < 4) return city.slug === "cherry-hill-nj" ? `${city.name} is where CleanGutters Lighting is based, so estimates here are the quickest to schedule.` : `It is only a few miles from our Cherry Hill base, so ${city.name} estimates are among the quickest to schedule.`;
  if (miles < 12) return `It is about ${m} miles from our Cherry Hill base, so ${city.name} estimates are usually easy to fit in.`;
  if (miles < 30) return `It is roughly ${m} miles from our Cherry Hill base, a regular part of the weekly schedule.`;
  if (miles < 55) return `It is roughly ${m} miles from Cherry Hill, so ${city.name} estimates are booked on set days with nearby towns.`;
  return `At roughly ${m} miles from Cherry Hill, ${city.name} is toward the outer edge of our area. Estimates are grouped on scheduled days so the drive makes sense, and they are still free.`;
}

// SERP title and meta description only. JSON-LD keeps townDescription().
const CORE_CTR_META = {
  "cherry-hill-nj": {
    title: "Gutter Guard Installation Cherry Hill, NJ | CleanGutters",
    description: "Gutter guard installation in Cherry Hill, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "mount-laurel-nj": {
    title: "Gutter Guard Installation Mount Laurel, NJ | CleanGutters",
    description: "Gutter guard installation in Mount Laurel, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "haddonfield-nj": {
    title: "Gutter Guard Installation Haddonfield, NJ | CleanGutters",
    description: "Gutter guard installation in Haddonfield, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "moorestown-nj": {
    title: "Gutter Guard Installation Moorestown, NJ | CleanGutters",
    description: "Gutter guard installation in Moorestown, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "marlton-nj": {
    title: "Gutter Guard Installation Marlton, NJ | CleanGutters",
    description: "Gutter guard installation in Marlton, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "medford-nj": {
    title: "Gutter Guard Installation Medford, NJ | CleanGutters",
    description: "Gutter guard installation in Medford, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
  "voorhees-nj": {
    title: "Gutter Guard Installation Voorhees, NJ | CleanGutters",
    description: "Gutter guard installation in Voorhees, NJ with stainless steel micro-mesh. Clog-free gutters. Local owner since 2009. Free estimate: (856) 874-6640.",
  },
};

function townTitle(city) {
  if (CORE_CTR_META[city.slug]) return CORE_CTR_META[city.slug].title;
  const loc = `${city.name}, ${city.state}`;
  const opts = [
    `Gutter Guards in ${loc} | Micro-Mesh Installation`,
    `Gutter Guards in ${loc} | Micro-Mesh Installed`,
    `Gutter Guards in ${loc} | Micro-Mesh`,
    `Gutter Guards in ${loc}`,
  ];
  return opts.find((t) => t.length <= 60) || opts[opts.length - 1];
}

function townDescription(city) {
  const loc = `${city.name}, ${city.state}`;
  const hood = (city.neighborhoods || []).filter((n) => !/^the /i.test(n) && n.length < 26);
  const zone = ZONES[zoneFor(city)];
  const tree = zone.trees[hashSlug(city.slug, "t") % zone.trees.length];
  const tails = [
    hood.length >= 2 ? `, from ${hood[0]} to ${hood[1]}` : null,
    hood.length >= 1 ? `, including ${hood[0]}` : null,
    ` under ${tree} and other trees`,
    "",
  ].filter((t) => t !== null);
  const leads = [
    (t) => `Professionally installed micro-mesh gutter guards for ${loc} homes${t}. Maintenance-free gutters. Free estimate: ${PHONE}.`,
    (t) => `Micro-mesh gutter guards installed in ${loc}${t}. Keep gutters maintenance-free. Free on-site estimate: ${PHONE}.`,
    (t) => `Stainless micro-mesh gutter guards for ${loc}${t}, professionally installed. Maintenance-free gutters. Free estimate: ${PHONE}.`,
  ];
  const lead = pick(leads, city.slug, "d");
  for (const t of tails) {
    const d = lead(t);
    if (d.length <= 155) return d;
  }
  return `Micro-mesh gutter guards in ${loc}. Free estimate: ${PHONE}.`;
}

// "a"/"an" before a town name, by sound. Uwchlan is pronounced "YOOK-lan", so it keeps "a".
const A_SOUND_EXCEPTIONS = /^(Uwchlan|Uni|Use|Eu|One)/i;
function indefArticle(name) {
  const n = String(name || "").trim();
  if (A_SOUND_EXCEPTIONS.test(n)) return "a";
  return /^[AEIOU]/i.test(n) ? "an" : "a";
}

const COST_INTROS = [
  (T) => `There is no honest flat price without seeing the house. For an average home with about 200 to 250 feet of gutter, professionally installed micro-mesh usually lands somewhere around $2,000 to $4,000. Where ${indefArticle(T)} ${T} job falls in that range comes down to a few things:`,
  (T) => `Most homeowners want a number before anyone climbs a ladder. A fair rule of thumb: an average house with 200 to 250 feet of gutter usually comes in around $2,000 to $4,000 for professionally installed micro-mesh. On ${indefArticle(T)} ${T} house, these are what move it up or down:`,
  (T) => `Price follows the house, not the zip code. As a starting point, micro-mesh on a typical home with roughly 200 to 250 feet of gutter tends to run about $2,000 to $4,000 installed. For ${T} homes, the estimate is built from these pieces:`,
];
const COST_ITEMS = [
  [
    ["Footage.", "Every run is measured, including porches, additions and garages."],
    ["Height and pitch.", "Two- and three-story eaves and steep roofs take more setup."],
    ["Gutter condition.", "Sagging runs, leaking seams or soft fascia get repaired first and are listed on their own line."],
    ["Downspouts.", "Clogged or undersized downspouts are flushed or upsized so water leaves the gutter as fast as the mesh lets it in."],
  ],
  [
    ["Total length of gutter.", "Front, back, porch roofs and any detached garage are all measured."],
    ["How high the gutters are.", "A ranch goes faster than a tall colonial with a steep back roof."],
    ["What shape the gutters are in.", "Repairs to hangers, seams or wood behind the gutter are priced separately so you can see them."],
    ["Water flow.", "Downspouts that are clogged or too small are cleared or replaced so the gutter can drain."],
  ],
  [
    ["Linear feet.", "The more gutter on the house, the more mesh it needs."],
    ["Access.", "Roof height, pitch and what sits below the gutter, such as decks or landscaping, affect setup time."],
    ["Repairs first.", "Loose or leaking sections are fixed before a guard goes on, and those repairs are itemized."],
    ["Downspout work.", "Every downspout is flushed, and any that cannot keep up are upsized."],
  ],
];
const COST_OUTROS = [
  `The <a href="/gutter-guards-cost">gutter guard cost guide</a> explains each factor. For the real number on your house, the <a href="#quote">free estimate</a> is done on site and written before anything is scheduled.`,
  `More detail on pricing is in the <a href="/gutter-guards-cost">gutter guard cost guide</a>. The exact price for your home comes from a <a href="#quote">free on-site estimate</a>, in writing.`,
  `Read the <a href="/gutter-guards-cost">gutter guard cost guide</a> for how each factor plays out, then book a <a href="#quote">free estimate</a> for a written price on your house.`,
];

function costDrivers(city) {
  const T = city.name;
  const intro = pick(COST_INTROS, city.slug, "ci")(T);
  const items = pick(COST_ITEMS, city.slug, "cl");
  const outro = pick(COST_OUTROS, city.slug, "co");
  const heads = [`What ${indefArticle(T)} ${T} gutter guard estimate depends on`, `Gutter guard cost in ${T}`, `How ${T} gutter guard prices are figured`];
  return `<section class="section"><div class="container">
<h2>${esc(pick(heads, city.slug, "ch"))}</h2>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(intro)}</p>
<ul style="max-width:75ch;padding-left:1.25rem;display:grid;gap:0.4rem">
${items.map(([k, v]) => `<li><strong>${esc(k)}</strong> ${esc(v)}</li>`).join("\n")}
</ul>
<p style="max-width:75ch;margin-top:0.9rem">${outro}</p>
</div></section>`;
}

const PROCESS_VARIANTS = [
  [
    "Free on-site assessment and roof pitch measurement",
    "Debris cleanout and inspection of every foot of existing gutter",
    "Realignment, resealing, and downspout flush",
    "Stainless micro-mesh installation fastened to the gutter",
    "Final water test and cleanup",
  ],
  [
    "Alex walks the house, measures every run and checks the roof edge",
    "Gutters are scooped out and flushed so the inspection is honest",
    "Loose hangers are reset, seams resealed and downspouts cleared",
    "Micro-mesh panels are cut to fit and screwed to the gutter lip",
    "Water is run through the system and the yard is cleaned up",
  ],
  [
    "Free estimate with measurements and photos of problem spots",
    "Full cleanout of the existing gutters and downspouts",
    "Repairs and re-pitching where the gutter needs it",
    "Stainless micro-mesh installed under the first shingle course",
    "Hose test of every run before Alex leaves",
  ],
];

const BRAND_NOTES = [
  "The guard Alex installs is Gutterglove's LeafBlaster Pro stainless micro-mesh, which carries a 40-year limited parts warranty, transferable to the next owner. CleanGutters adds its own lifetime transferable workmanship warranty in writing, including a free return if the guard itself clogs. Both documents are reviewed with you before work is scheduled.",
  "Two warranties come with the job. The mesh itself, Gutterglove's LeafBlaster Pro, has a 40-year limited parts warranty from Gutterglove, transferable to the next owner. The installation has CleanGutters' lifetime transferable workmanship warranty, and if the guard clogs, Alex comes back at no charge. You get both in writing.",
  "Every installation is covered in writing twice: by CleanGutters' lifetime transferable workmanship warranty, which includes a free return visit if the guard clogs, and by the Gutterglove 40-year limited parts warranty, transferable to the next owner. Alex goes over both before the job is booked.",
];

function neighborhoodCardSection(heading, intro, cards) {
  const introText = cleanCopy(intro);
  return `<section class="section section-alt"><div class="container">
<h2>${esc(heading)}</h2>
${introText ? `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(introText)}</p>` : ""}
<div class="service-grid" style="margin-top:1.25rem">${cards.map(([n, t]) => `<article class="service-card"><h3>${esc(n)}</h3><p>${esc(t)}</p></article>`).join("")}</div>
</div></section>`;
}

// Deep local pages. Neighborhood cards are inserted after the first two hand-written sections.
const DEEP_TOWN = {
  [CHERRY_HILL_SLUG]: {
    sections: cherryHillSections,
    neighborhoods: cherryHillNeighborhoods,
    cards: cherryHillNeighborhoodCards,
    cardHeading: "Gutter guards in Cherry Hill, by neighborhood",
    cardIntro: "Cherry Hill is a large township, and gutter problems change from street to street. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: cherryHillFaqs,
    areaServed: cherryHillAreaServed,
    placeName: "Cherry Hill, NJ",
  },
  [MOUNT_LAUREL_SLUG]: {
    sections: mountLaurelSections,
    neighborhoods: mountLaurelNeighborhoods,
    cards: mountLaurelNeighborhoodCards,
    cardHeading: "Gutter guards in Mount Laurel, by neighborhood",
    cardIntro: "Mount Laurel covers townhomes, 55-and-over villages and wooded single-family lots. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: mountLaurelFaqs,
    areaServed: mountLaurelAreaServed,
    placeName: "Mount Laurel, NJ",
  },
  [HADDONFIELD_SLUG]: {
    sections: haddonfieldSections,
    neighborhoods: haddonfieldNeighborhoods,
    cards: haddonfieldNeighborhoodCards,
    cardHeading: "Gutter guards in Haddonfield, by neighborhood",
    cardIntro: "Haddonfield is a small borough, but gutters on Kings Highway and near Hopkins Pond face different conditions. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: haddonfieldFaqs,
    areaServed: haddonfieldAreaServed,
    placeName: "Haddonfield, NJ",
  },
  [MOORESTOWN_SLUG]: {
    sections: moorestownSections,
    neighborhoods: moorestownNeighborhoods,
    cards: moorestownNeighborhoodCards,
    cardHeading: "Gutter guards in Moorestown, by neighborhood",
    cardIntro: "Moorestown runs from historic Main Street houses to newer golf-course roofs. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: moorestownFaqs,
    areaServed: moorestownAreaServed,
    placeName: "Moorestown, NJ",
  },
  [MARLTON_SLUG]: {
    sections: marltonSections,
    neighborhoods: marltonNeighborhoods,
    cards: marltonNeighborhoodCards,
    cardHeading: "Gutter guards in Marlton, by neighborhood",
    cardIntro: "Marlton is part of Evesham Township, and gutters in Kings Grant and along Route 70 face different debris. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: marltonFaqs,
    areaServed: marltonAreaServed,
    placeName: "Marlton, NJ",
  },
  [MEDFORD_SLUG]: {
    sections: medfordSections,
    neighborhoods: medfordNeighborhoods,
    cards: medfordNeighborhoodCards,
    cardHeading: "Gutter guards in Medford, by neighborhood",
    cardIntro: "Medford runs from the historic village to lake lots in the pines. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: medfordFaqs,
    areaServed: medfordAreaServed,
    placeName: "Medford, NJ",
  },
  [VOORHEES_SLUG]: {
    sections: voorheesSections,
    neighborhoods: voorheesNeighborhoods,
    cards: voorheesNeighborhoodCards,
    cardHeading: "Gutter guards in Voorhees, by neighborhood",
    cardIntro: "Voorhees is lake lots, older cottages, and the streets around the Town Center. These are the neighborhoods we serve and what Alex checks first in each one.",
    faqs: voorheesFaqs,
    areaServed: voorheesAreaServed,
    placeName: "Voorhees, NJ",
  },
};

function priorityExtraSection(city) {
  const deep = DEEP_TOWN[city.slug];
  const extra = deep ? deep.sections : null;
  const blocks = extra ? [...(priorityTownExtra[city.slug] || []), ...extra] : priorityTownExtra[city.slug];
  if (!blocks) return "";
  const hoodCards = deep
    ? neighborhoodCardSection(deep.cardHeading, deep.cardIntro, deep.cards)
    : "";
  // Paragraph strings may contain a vetted internal <a> link; everything else is escaped.
  const safe = (t) => esc(t).replace(/&lt;a href=&quot;(\/[a-z0-9\-\/]+)&quot;&gt;([^&<]+)&lt;\/a&gt;/g, '<a href="$1">$2</a>');
  const rendered = blocks.map((b) => `<section class="section"><div class="container">
<h2>${esc(b.h2)}</h2>
${b.p.map((t) => stripFillerSentences(t)).filter(Boolean).map((t) => `<p style="max-width:75ch;margin-bottom:0.9rem">${safe(t)}</p>`).join("\n")}
</div></section>`);
  // Neighborhood cards go right after the first two hand-written sections.
  if (deep) rendered.splice(Math.min(2, rendered.length), 0, hoodCards);
  return rendered.join("\n");
}

const TOWN_RECOMMEND = {
  "alloway-nj": "Micro-mesh, because oak leaves and sweetgum balls from the lake streets stay on the mesh instead of packing the gutter.",
  "amity-pa": "Stainless micro-mesh, because oak leaves and maple seeds are what fill these gutters.",
  "bear-de": "Stainless micro-mesh, because pine needles and sweetgum balls stay on top of it instead of filling the gutter.",
  "blackwood-nj": "Micro-mesh, because oak leaves, maple seeds and sweetgum balls stay on the mesh while rain goes through.",
  "brick-nj": "Fastened stainless micro-mesh, because salt air and wind-blown needles and grit get past a plastic screen.",
  "bridgeton-nj": "Micro-mesh, because wet oak and maple debris stays on the mesh instead of sitting in the trough.",
  "burlington-nj": "Micro-mesh, because street-tree leaves and seeds stay on the mesh and the downspout can still drain.",
  "camden-nj": "Rigid micro-mesh for row houses, because short gutters fill with street-tree seeds and roof grit.",
  "carneys-point-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh instead of clogging the outlet.",
  "chester-pa": "Rigid micro-mesh, because short runs fill with street-tree leaves and grit.",
  "coopersburg-pa": "Rigid stainless micro-mesh, fastened down, because oak leaves and wind-blown seeds need a fine cover that can take snow.",
  "deptford-nj": "Micro-mesh, because oak leaves, maple seeds and sweetgum balls stay on top while rain goes through.",
  "florence-nj": "Micro-mesh, because shade-tree leaves and seeds stay on the mesh instead of packing a low gutter.",
  "glassboro-nj": "Micro-mesh, because oak leaves and maple seeds are the debris on the residential streets.",
  "haddon-township-nj": "Micro-mesh, because oak and maple debris from the street trees stays on the mesh.",
  "haddonfield-nj": "Stainless micro-mesh, because the short historic eaves fill with oak leaves and maple seeds.",
  "maple-shade-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh while rain goes through.",
  "maurice-river-nj": "Stainless micro-mesh, because pine needles stay on top instead of matting in the gutter.",
  "middletown-de": "Stainless micro-mesh, because pine needles and sweetgum balls stay on the mesh.",
  "millville-nj": "Stainless micro-mesh, because pine needles are small enough to pass a screen and mat in the gutter.",
  "mount-ephraim-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh instead of filling a short borough gutter.",
  "mullica-hill-nj": "Micro-mesh, because oak leaves and sweetgum balls stay on the mesh while rain goes through.",
  "new-castle-de": "Stainless micro-mesh, because pine needles and sweetgum balls stay on top of the mesh.",
  "norristown-pa": "Rigid micro-mesh, because street-tree seeds and grit clog the short runs.",
  "paulsboro-nj": "Micro-mesh, because wet oak and maple debris stays on the mesh instead of sitting in the trough.",
  "pennsauken-nj": "Micro-mesh, because oak leaves, maple seeds and sweetgum balls stay on the mesh.",
  "pennsville-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh while rain goes through.",
  "philadelphia-pa": "Rigid micro-mesh on houses with a real roof edge, because street-tree seeds and grit clog short gutters.",
  "pilesgrove-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh instead of packing the gutter.",
  "pittsgrove-nj": "Micro-mesh, because oak and maple debris stays on the mesh while rain goes through.",
  "pleasantville-nj": "Fastened stainless micro-mesh, because salt air and fine needles and grit get past a plastic screen.",
  "salem-nj": "Micro-mesh, because wet oak and maple leaves stay on the mesh instead of sitting in the trough.",
  "sewell-nj": "Micro-mesh, because oak leaves and maple seeds from the township streets stay on the mesh.",
  "trenton-nj": "Rigid micro-mesh, because short gutters fill with street-tree seeds and grit.",
  "upper-darby-pa": "Rigid micro-mesh, because short twin-house gutters fill with maple and oak leaves and grit.",
  "upper-deerfield-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh while rain goes through.",
  "voorhees-nj": "Stainless micro-mesh, because oak leaves and pine needles both show up and a screen lets the needles through.",
  "west-deptford-nj": "Micro-mesh, because oak leaves and maple seeds stay on the mesh instead of packing the gutter.",
  "willingboro-nj": "Micro-mesh, because pin-oak debris and maple seeds stay on the mesh instead of holding water in the trough.",
  "woodbury-nj": "Micro-mesh, because oak leaves and maple seeds pack the short downtown runs.",
};

function zoneSection(city) {
  const key = zoneFor(city);
  const z = ZONES[key];
  const ctx = { T: city.name, county: city.county || city.stateFull };
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => ctx[k] ?? "");
  const trees = pick(z.treeText, city.slug, "tree");
  const weather = pick(z.weatherText, city.slug, "wx");
  const climate = city.climate && !/leafblaster|gutterglove/i.test(city.climate) ? cleanCopy(city.climate) : "";
  return `<section class="section section-alt"><div class="container">
<p class="eyebrow">${esc(z.label)} &middot; ${esc(city.name)}, ${esc(city.state)}</p>
<h2>Trees, storms and winter in ${esc(city.name)}</h2>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(fill(trees))}</p>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(fill(weather))}</p>
${climate ? `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(climate)}</p>` : ""}
<p style="max-width:75ch"><strong>What we recommend in ${esc(city.name)}:</strong> ${esc(TOWN_RECOMMEND[city.slug] || z.bestGuard)} See how <a href="/types-of-gutter-guards">micro-mesh compares with screens, foam and brush guards</a>.</p>
</div></section>`;
}

function glanceSection(city, miles) {
  const f = townFacts[city.slug] || {};
  const z = ZONES[zoneFor(city)];
  const cards = [
    ["County", city.county ? `${city.county}, ${city.state}` : city.stateFull],
    f.pop2020 ? ["Population (2020 Census)", f.pop2020.toLocaleString("en-US")] : null,
    ["From our Cherry Hill base", miles < 4 ? (city.slug === "cherry-hill-nj" ? "Home base" : "A few miles") : `About ${Math.max(5, Math.round(miles / 5) * 5)} miles`],
    (city.zips || []).length ? ["ZIP codes", city.zips.join(", ")] : null,
    ["Common trees over roofs", z.trees.slice(0, 3).join(", ")],
    ["Estimate", "Free, on site, written by the owner"],
  ].filter(Boolean);
  return `<div class="service-grid" style="margin-top:1.25rem">${cards
    .map(([k, v]) => `<article class="service-card"><h3>${esc(k)}</h3><p>${esc(v)}</p></article>`)
    .join("")}</div>`;
}

function generatedFaqs(city, miles, copyFaqs) {
  const loc = `${city.name}, ${city.state}`;
  const z = ZONES[zoneFor(city)];
  const nearby = nearestTowns(city, 3).map((t) => t.name);
  const v = (salt, arr) => pick(arr, city.slug, salt);
  const T = city.name;
  const pool = [
    {
      q: v("q0", [`How much do gutter guards cost in ${loc}?`, `What do gutter guards cost in ${loc}?`, `How much is gutter guard installation in ${T}?`]),
      a: v("a0", [
        `For an average home with about 200 to 250 feet of gutter, professionally installed micro-mesh usually runs around $2,000 to $4,000. Footage, roof height, pitch and any repairs move the price. The exact number for ${indefArticle(T)} ${T} home comes from a free on-site estimate.`,
        `A typical house with 200 to 250 feet of gutter usually falls around $2,000 to $4,000 for micro-mesh, installed. Taller homes, steep roofs and gutters that need repair cost more. Alex measures your ${T} house and writes the price at a free estimate.`,
        `Most average-size homes land in the $2,000 to $4,000 range for professionally installed micro-mesh, based on about 200 to 250 feet of gutter. Your ${T} price depends on footage, height and gutter condition, and it is written up at a free on-site visit.`,
      ]),
    },
    {
      q: v("q1", [`What kind of gutter guard works best in ${T}?`, `Which gutter guard is best for ${T} homes?`, `What is the best gutter guard for ${loc}?`]),
      a: v("a1", [
        `Micro-mesh is the guard we install on these roofs. Screens and foam inserts cost less up front but tend to let small debris through or hold it.`,
        `Micro-mesh is the cover we fit here. Cheaper screens, foam and brush inserts either let fine debris in or trap it, so they end up needing cleaning anyway.`,
        `We install micro-mesh on these roofs. The comparison with screens, foam and brushes is laid out in our guide to types of gutter guards.`,
      ]),
    },
    {
      q: v("q2", [`Do you install gutter guards in ${T} and nearby towns?`, `Do you serve ${T}, ${city.state}?`, `Will you come out to ${T} for an estimate?`]),
      a: `Yes. ${scheduleLine(city, miles)}${nearby.length ? ` Nearby towns on the same days include ${nearby.join(", ")}.` : ""}`,
    },
    {
      q: v("q3", [`Are gutter guards worth it for ${indefArticle(T)} ${T} home?`, `Is it worth putting gutter guards on a house in ${T}?`, `Are micro-mesh gutter guards worth the money in ${T}?`]),
      a: v("a3", [
        `If trees overhang the roof or the gutters are hard to reach, usually yes. Micro-mesh ends repeated gutter cleanings, and it keeps water moving to the downspouts during storms. If your gutters are in the open with little debris, cleaning may be the cheaper choice, and the estimate will say so.`,
        `For most homes with trees nearby, yes. Paying for cleanings twice a year or more adds up, and every cleaning is another ladder trip. If your house has little debris, regular cleaning can be the better deal, and Alex will tell you that at the estimate.`,
        `It depends on the trees and the height of the house. Under heavy canopy or on two-story homes, guards end the ladder cleanings. On an open lot with few trees, cleaning may be enough.`,
      ]),
    },
    {
      q: v("q4", [`Will micro-mesh gutter guards handle ${T} winters?`, `What happens to gutter guards in ${T} snow and ice?`, `Do gutter guards cause ice problems in ${T}?`]),
      a: v("a4", [
        `Micro-mesh is fastened to the gutter and tucked under the shingle edge, so snow slides over it and it does not trap ice on a lip. No gutter guard prevents ice dams on its own, but a clear gutter lets meltwater drain.`,
        `A rigid micro-mesh guard carries snow load without bending, and because it sits nearly flat under the shingle edge it does not create a ledge for ice. Ice dams come from attic heat and snow, so no guard stops them alone, but a clear gutter drains meltwater better than a clogged one.`,
        `They hold up well. The mesh is screwed down, so ice and snow do not lift it, and the flat profile lets snow slide off. Any roof can still form ice dams in a hard winter, but keeping the gutter free of leaves gives meltwater somewhere to go.`,
      ]),
    },
    {
      q: v("q5", [`Is the estimate in ${T} really free?`, `Do you charge for a gutter guard estimate in ${T}?`, `Is there a cost to get a quote in ${T}?`]),
      a: v("a5", [
        `Yes. The on-site estimate and gutter inspection are free, with no obligation. You get a written price before anything is scheduled.`,
        `No charge. Alex comes out, inspects and measures the gutters, and gives you a written price. There is no obligation to book.`,
        `The estimate is free. It includes an inspection of the gutters and downspouts and a written price, and you decide afterward whether to go ahead.`,
      ]),
    },
  ];
  const own = (copyFaqs || [])
    .map((f) => ({ q: cleanCopy(f.q), a: cleanCopy(f.a) }))
    .filter((f) => f.q && f.a && !/clean or repair gutters in .+ before/i.test(f.q) && !/the same (as|quote as|job as)/i.test(f.q));
  const ownQs = new Set(own.map((f) => f.q.toLowerCase()));
  const start = hashSlug(city.slug, "faq") % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  // Always keep cost and "do you install" questions; rotate the rest.
  const must = [pool[0], pool[2]];
  const rest = rotated.filter((f) => !must.includes(f));
  const want = Math.max(6, own.length + 3);
  const out = [...own];
  for (const f of [...must, ...rest]) {
    if (out.length >= want) break;
    if (!ownQs.has(f.q.toLowerCase())) out.push(f);
  }
  if (DEEP_TOWN[city.slug]) out.push(...DEEP_TOWN[city.slug].faqs);
  return out;
}

// Inbound links for the second batch of town pages (data/more-towns.mjs) and for three pages Google has not
// indexed yet (Lakewood NJ, Newark DE, Cape May NJ). Each target is linked from its nearest existing town
// pages, even when it falls outside their six nearest-town chips, so crawlers always find it.
const FEATURED_SLUGS = ["lakewood-nj", "newark-de", "cape-may-nj"].filter((slug) => KEPT_SLUGS.has(slug));
const NEW_BATCH_SLUGS = new Set(moreTowns.map((t) => t.slug));
const INBOUND = (() => {
  const map = new Map();
  const targets = [...moreTowns.map((t) => [t, 3]), ...FEATURED_SLUGS.map((slug) => [TOWN_BY_SLUG.get(slug), 6])];
  for (const [target, count] of targets) {
    if (!target) continue;
    const sources = ALL_TOWNS.filter((t) => t.slug !== target.slug && !NEW_BATCH_SLUGS.has(t.slug) && t.lat && t.lng)
      .map((t) => ({ t, d: driveMiles(target, t) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, count);
    for (const { t } of sources) {
      if (!map.has(t.slug)) map.set(t.slug, []);
      map.get(t.slug).push(target.slug);
    }
  }
  return map;
})();

// Real borders, checked by hand. "Next town over" and "next door" may only link these towns.
const NEXT_TOWN = {
  "berkeley-township-nj": ["toms-river-nj"],
  "carneys-point-nj": ["penns-grove-nj"],
};
const NEXT_DOOR_OK = {
  "index.html": ["haddonfield-nj"],
  "service-areas/berkeley-township-nj.html": ["toms-river-nj"],
  "service-areas/carneys-point-nj.html": ["penns-grove-nj"],
  "service-areas/marlton-nj.html": ["medford-nj", "mount-laurel-nj", "voorhees-nj", "cherry-hill-nj"],
  "service-areas/moorestown-nj.html": ["mount-laurel-nj", "maple-shade-nj"],
  "service-areas/voorhees-nj.html": ["cherry-hill-nj", "marlton-nj", "berlin-nj"],
};

const FEATURED_LEADS = [
  (a) => `Working near here? Alex also installs micro-mesh gutter guards in ${a}.`,
  (a) => `Alex also takes jobs in ${a}.`,
  (a) => `Alex also covers ${a}.`,
];

// Descriptive anchors on the town pages that sit next to Mount Laurel or Cherry Hill.
// Chip text stays a place name except for these pairs, where the keyword anchor is the link.
const NEARBY_KEYWORD_ANCHORS = {
  "moorestown-nj": { "mount-laurel-nj": "Mount Laurel" },
  "marlton-nj": {
    "mount-laurel-nj": "Mount Laurel",
    "cherry-hill-nj": "Cherry Hill",
    "moorestown-nj": "Moorestown",
    "haddonfield-nj": "Haddonfield",
    "medford-nj": "Medford",
    "voorhees-nj": "Voorhees",
  },
  "medford-nj": {
    "mount-laurel-nj": "Mount Laurel",
    "marlton-nj": "Marlton",
    "voorhees-nj": "Voorhees",
  },
  "maple-shade-nj": {
    "mount-laurel-nj": "Mount Laurel",
    "moorestown-nj": "Moorestown",
    "haddonfield-nj": "Haddonfield",
  },
  "voorhees-nj": {
    "cherry-hill-nj": "Cherry Hill",
    "haddonfield-nj": "Haddonfield",
    "marlton-nj": "Marlton",
  },
  "haddonfield-nj": { "cherry-hill-nj": "Cherry Hill" },
  "cherry-hill-nj": {
    "haddonfield-nj": "Haddonfield",
    "voorhees-nj": "Voorhees",
    "marlton-nj": "Marlton",
  },
  "mount-laurel-nj": {
    "moorestown-nj": "Moorestown",
    "marlton-nj": "Marlton",
    "medford-nj": "Medford",
  },
  "collingswood-nj": { "haddonfield-nj": "Haddonfield" },
  "berlin-nj": {
    "voorhees-nj": "Voorhees",
    "marlton-nj": "Marlton",
    "medford-nj": "Medford",
  },
  "lindenwold-nj": {
    "voorhees-nj": "Voorhees",
    "marlton-nj": "Marlton",
  },
  "tabernacle-nj": {
    "medford-nj": "Medford",
    "marlton-nj": "Marlton",
  },
};

const NEARBY_KEYWORD_LINES = {
  "moorestown-nj": `Moorestown shares a line with Mount Laurel. See <a href="/service-areas/mount-laurel-nj">Mount Laurel</a> for micro-mesh on Bridlewood, Larchmont, Ramblewood and Rancocas Woods roofs. Haddonfield is a short drive southwest and a different roof. See <a href="/service-areas/haddonfield-nj">Haddonfield</a> for Kings Highway, the Estate Section and Birdwood. East of here, <a href="/service-areas/marlton-nj">Marlton</a> covers Kings Grant, Brush Hollow and Greentree, and <a href="/service-areas/medford-nj">Medford</a> covers Taunton Lakes, Birchwood Lakes and Centennial Lake.`,
  "marlton-nj": `<a href="/service-areas/mount-laurel-nj">Mount Laurel</a> and <a href="/service-areas/cherry-hill-nj">Cherry Hill</a> are the townships next door. The Pine Barrens side is <a href="/service-areas/medford-nj">Medford</a>, from the Medford Lakes border to Centennial Lake. Across the county line, <a href="/service-areas/voorhees-nj">Voorhees</a> covers Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon. Also nearby: <a href="/service-areas/moorestown-nj">Moorestown</a> for Main Street and Laurel Creek, and <a href="/service-areas/haddonfield-nj">Haddonfield</a> for the historic district and West Haddonfield.`,
  "medford-nj": `Mount Laurel is the neighboring township on the way toward Cherry Hill. See <a href="/service-areas/mount-laurel-nj">Mount Laurel</a> for Ramblewood, Rancocas Woods and the rest of that township. Marlton, which is Evesham Township, is the next suburb west. See <a href="/service-areas/marlton-nj">Marlton</a> for Kings Grant, Brush Hollow, Marlton Lakes and Greentree. <a href="/service-areas/voorhees-nj">Voorhees</a> is the Camden County township past Marlton, for Sturbridge Lakes and Ashland.`,
  "maple-shade-nj": `Maple Shade borders Mount Laurel and Moorestown. See <a href="/service-areas/mount-laurel-nj">Mount Laurel</a> for Larchmont to Rancocas Woods and <a href="/service-areas/moorestown-nj">Moorestown</a> for Main Street, Lenola and Laurel Creek. Haddonfield is a short drive southwest. See <a href="/service-areas/haddonfield-nj">Haddonfield</a> for Kings Highway and Birdwood. Farther east, <a href="/service-areas/marlton-nj">Marlton</a> covers Kings Grant and Greentree, and <a href="/service-areas/medford-nj">Medford</a> covers the pines at Taunton Lakes and Centennial Lake.`,
  "voorhees-nj": `Cherry Hill is the next township over and our home base. See <a href="/service-areas/cherry-hill-nj">Cherry Hill</a> for Kingston Estates, Barclay Farm, Woodcrest and Erlton. West of Cherry Hill, see <a href="/service-areas/haddonfield-nj">Haddonfield</a> for the historic district and West Haddonfield. Marlton shares the east line. See <a href="/service-areas/marlton-nj">Marlton</a> for Kings Grant, Marlton Lakes, Brush Hollow and the Greentree corridor. <a href="/service-areas/moorestown-nj">Moorestown</a> covers the Burlington County side, from Lenola to Laurel Creek.`,
  "haddonfield-nj": `Cherry Hill wraps around this borough. See <a href="/service-areas/cherry-hill-nj">Cherry Hill</a> for micro-mesh installation in Kingston Estates, Barclay Farm, Woodcrest and Erlton. North of Maple Shade, see <a href="/service-areas/moorestown-nj">Moorestown</a> for Main Street, Stanwick, Lenola and Laurel Creek. East of Cherry Hill, <a href="/service-areas/voorhees-nj">Voorhees</a> covers Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon, and <a href="/service-areas/marlton-nj">Marlton</a> covers Kings Grant and Greentree in Evesham.`,
  "cherry-hill-nj": `Haddonfield is the borough on this township's west side. See <a href="/service-areas/haddonfield-nj">Haddonfield</a> for Kings Highway, the Estate Section, Birdwood, West Haddonfield and Hopkins Pond. <a href="/service-areas/moorestown-nj">Moorestown</a> is a short drive north, for Main Street, Stanwick, Lenola and Laurel Creek. East of here, <a href="/service-areas/voorhees-nj">Voorhees</a> covers Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon. <a href="/service-areas/marlton-nj">Marlton</a> is Evesham Township, from Kings Grant and Brush Hollow to Marlton Lakes and Greentree.`,
  "mount-laurel-nj": `Moorestown shares the west line. See <a href="/service-areas/moorestown-nj">Moorestown</a> for Main Street, Stanwick, Lenola, Moorestown Estates and Laurel Creek. <a href="/service-areas/haddonfield-nj">Haddonfield</a> is the Camden County borough past Cherry Hill, with short historic eaves along Kings Highway. Marlton is the next township south. See <a href="/service-areas/marlton-nj">Marlton</a> for Kings Grant, Brush Hollow, Marlton Lakes and Greentree. <a href="/service-areas/medford-nj">Medford</a> is the wooded township past Marlton, from Taunton Lakes to Centennial Lake.`,
  "collingswood-nj": `Haddonfield is a short drive east. See <a href="/service-areas/haddonfield-nj">Haddonfield</a> for Kings Highway, West Haddonfield and Birdwood. <a href="/service-areas/moorestown-nj">Moorestown</a> is the Burlington County township north of Maple Shade, from Lenola to Laurel Creek. Farther east, <a href="/service-areas/voorhees-nj">Voorhees</a> covers Sturbridge Lakes, Kirkwood and Echelon, and <a href="/service-areas/marlton-nj">Marlton</a> covers Kings Grant and the Greentree corridor.`,
  "berlin-nj": `Voorhees is the township on the way back toward Cherry Hill. See <a href="/service-areas/voorhees-nj">Voorhees</a> for Sturbridge Lakes, Alluvium, Kirkwood, Ashland and Echelon. Marlton is a short drive north. See <a href="/service-areas/marlton-nj">Marlton</a> for Kings Grant, Brush Hollow, Marlton Lakes and Greentree. <a href="/service-areas/medford-nj">Medford</a> stays in the pines, from the Medford Lakes border to Centennial Lake.`,
  "lindenwold-nj": `Voorhees wraps the north side of this borough. See <a href="/service-areas/voorhees-nj">Voorhees</a> for Kirkwood, Ashland, Sturbridge Lakes and the Echelon streets around Voorhees Town Center. <a href="/service-areas/marlton-nj">Marlton</a> is the Evesham Township page, for Kings Grant, Marlton Lakes and Greentree.`,
  "tabernacle-nj": `Medford is the township between here and the suburbs. See <a href="/service-areas/medford-nj">Medford</a> for the Medford Lakes border, Taunton Lakes, Birchwood Lakes, Deerbrook and Centennial Lake. <a href="/service-areas/marlton-nj">Marlton</a> is a short drive west, for Kings Grant and Brush Hollow on the Pinelands edge.`,
};

function nearbyChipLabel(_fromSlug, town) {
  return town.name;
}

function nearbyKeywordLine(fromSlug, links) {
  const html = NEARBY_KEYWORD_LINES[fromSlug];
  if (!html) return "";
  const needed = Object.keys(NEARBY_KEYWORD_ANCHORS[fromSlug] || {});
  if (!needed.every((slug) => links.some((t) => t.slug === slug))) return "";
  return `<p style="max-width:75ch;margin-bottom:0.75rem">${html}</p>\n`;
}

function nearbyLinksSection(city, county) {
  const near = nearestTowns(city, 6);
  const named = (city.nearbyTowns || [])
    .map((n) => TOWN_BY_NAME.get(n.toLowerCase()))
    .filter((t) => t && KEPT_SLUGS.has(t.slug) && t.slug !== city.slug && !near.includes(t));
  const base = [...near, ...named].slice(0, 8);
  const inbound = (INBOUND.get(city.slug) || []).map((slug) => TOWN_BY_SLUG.get(slug)).filter((t) => t && KEPT_SLUGS.has(t.slug) && !base.includes(t));
  const links = [...base, ...inbound];
  const featured = links.filter((t) => FEATURED_SLUGS.includes(t.slug));
  const nextTowns = (NEXT_TOWN[city.slug] || []).map((slug) => TOWN_BY_SLUG.get(slug)).filter(Boolean);
  const nextTownLine = nextTowns.length
    ? `<p style="max-width:75ch;margin-bottom:1rem">Next town over? See ${nextTowns.map((t) => `<a href="/service-areas/${t.slug}">${esc(t.name)}, ${esc(t.state)}</a>`).join(" and ")}.</p>\n`
    : "";
  const featuredLine = featured.length
    ? `<p style="max-width:75ch;margin-bottom:1rem">${pick(FEATURED_LEADS, city.slug, "fl")(featured.map((t) => `<a href="/service-areas/${t.slug}">${esc(t.name)}, ${esc(t.state)}</a>`).join(" and "))}</p>\n`
    : "";
  const hoods = DEEP_TOWN[city.slug]?.neighborhoods || city.neighborhoods || [];
  const marks = (city.landmarks || []).filter((l) => !hoods.includes(l));
  return `<section class="section section-alt"><div class="container">
<h2>Where we work in and around ${esc(city.name)}</h2>
${hoods.length ? `<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Neighborhoods:</p>
<div class="chip-list" style="margin-bottom:1rem">${hoods.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>` : ""}
${marks.length ? `<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Landmarks:</p>
<div class="chip-list" style="margin-bottom:1rem">${marks.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>` : ""}
${(city.zips || []).length ? `<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">ZIP codes:</p>
<div class="zip-list" style="margin-bottom:1.5rem">${city.zips.map((z) => `<span>${esc(z)}</span>`).join("")}</div>` : ""}
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Gutter guards in nearby towns:</p>
${nearbyKeywordLine(city.slug, links)}<div class="chip-list" style="margin-bottom:1rem">${links.map((t) => `<a class="chip" href="/service-areas/${t.slug}">${esc(nearbyChipLabel(city.slug, t))}</a>`).join("")}</div>
${nextTownLine}${featuredLine}<p style="max-width:75ch">${county ? `${esc(city.name)} is part of our <a href="/service-areas/county/${county.slug}">${esc(county.name)}, ${esc(county.state)} service area</a>. ` : ""}<a href="/locations">See every town we serve</a>.</p>
</div></section>`;
}

const SERVICE_BLURBS = {
  "gutter-guards": [
    "Professionally installed stainless micro-mesh gutter guards that keep gutters maintenance-free.",
    "Micro-mesh guards fastened to your existing gutters after they are cleaned and checked.",
    "Stainless micro-mesh that keeps leaves, needles and seeds out while rain goes through.",
  ],
  "permanent-outdoor-lighting": [
    "Year-round programmable roofline lighting for holidays, game days and every night.",
    "Permanent LED lights in a low-profile channel along the roofline, controlled from your phone.",
    "Roofline lighting that stays up all year, so there are no more holiday ladder trips.",
  ],
  "gutter-cleaning": [
    "Professional gutter cleanout with full inspection and downspout flush.",
    "Hand cleaning, bagged debris and a downspout flush, with notes on anything that needs repair.",
    "A full cleanout and flush when the gutters are not ready for guards yet.",
  ],
  "seamless-gutters": [
    "Custom-formed, single-piece aluminum gutters cut on your driveway.",
    "New seamless aluminum gutters where the old runs are past repair.",
    "Seamless 5- and 6-inch gutters formed on site to fit each run.",
  ],
};

function townGuardPage(city) {
  const detail = coreTownDetail[city.slug];
  const base = townCopyFor(city);
  const copy = detail ? { ...base, ...detail } : base;
  const canonical = `${SITE}/service-areas/${city.slug}`;
  const loc = `${city.name}, ${city.state}`;
  const title = townTitle(city);
  const description = townDescription(city);
  const metaDescription = CORE_CTR_META[city.slug]?.description || description;
  if (CORE_CTR_META[city.slug]) {
    if (title.length < 50 || title.length > 60) throw new Error(`CTR title length ${title.length} for ${city.slug}: ${title}`);
    if (metaDescription.length < 140 || metaDescription.length > 155) throw new Error(`CTR description length ${metaDescription.length} for ${city.slug}: ${metaDescription}`);
    if (/leafblaster|\$99/i.test(`${title} ${metaDescription}`)) {
      throw new Error(`Forbidden wording in CTR meta for ${city.slug}`);
    }
  }
  if (description.length > 155) throw new Error(`Description over 155 for ${city.slug}: ${description.length}`);
  const county = countyForTown.get(city.slug);
  const miles = milesBetween(BIZ_GEO, city);
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/locations", item: `${SITE}/locations` },
    ...(county ? [{ name: `${county.name}, ${county.state}`, href: `/service-areas/county/${county.slug}`, item: `${SITE}/service-areas/county/${county.slug}` }] : []),
    { name: loc, href: canonical, item: canonical },
  ];
  const guards = serviceMap["gutter-guards"];
  const faqs = generatedFaqs(city, miles, copy.faqs);
  // Towns whose page showed a testimonial before the testimonials were replaced with real Google reviews.
  const TESTIMONIAL_TOWNS = new Set(["bensalem-pa", "haddonfield-nj", "marlton-nj", "moorestown-nj", "philadelphia-pa", "princeton-nj", "toms-river-nj", "voorhees-nj", "wilmington-de"]);
  const reviews = TESTIMONIAL_TOWNS.has(city.slug) ? townReviews(city) : [];
  const pair = detail ? copy.photos : JOB_PAIRS[pairForTown(city.slug)];
  const idx = hashSlug(city.slug, "img");
  const grid = detail ? copy.photos.more : [JOB_GRID[idx % JOB_GRID.length], JOB_GRID[(idx + 2) % JOB_GRID.length]];
  const lead = cleanCopy(copy.lead);
  const paragraphs = (copy.paragraphs || []).map(cleanCopy).filter(Boolean);
  const coreExtra = dedupeAgainst(detail ? [copy.housing, copy.trees, copy.places].map(cleanCopy).filter(Boolean) : townRoofNotes[city.slug] ? [townRoofNotes[city.slug]] : [], paragraphs);
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Gutter Guard Installation in ${loc}`,
    serviceType: "Gutter Guard Installation",
    description,
    provider: { "@id": SITE + "/#business", "@type": "HomeAndConstructionBusiness", name: BIZ_NAME, telephone: PHONE_INTL },
    areaServed: {
      "@type": "City",
      name: loc,
      ...(city.county ? { containedInPlace: { "@type": "AdministrativeArea", name: `${city.county}, ${city.stateFull}` } } : {}),
    },
    offers: { "@type": "Offer", name: "Free on-site gutter guard estimate", price: "0", priceCurrency: "USD" },
    url: canonical,
  };
  const lbLd = localBusinessSchema(city, canonical);
  const deepTown = DEEP_TOWN[city.slug];
  if (deepTown) {
    const area = deepTown.areaServed({ county: city.county, stateFull: city.stateFull });
    lbLd.areaServed = area;
    lbLd.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: `Gutter guard installation in ${deepTown.placeName}`,
      itemListElement: [{ "@type": "Offer", itemOffered: { "@type": "Service", name: `Gutter Guard Installation in ${loc}`, url: canonical } }],
    };
    serviceLd.areaServed = area;
    serviceLd.url = canonical;
  }
  const jsonLdBlocks = [
    jsonLd(lbLd),
    jsonLd(serviceLd),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(faqs, { cityName: city.name, state: city.state })),
  ];
  const steps = detail ? copy.steps : pick(PROCESS_VARIANTS, city.slug, "pr");
  const eyebrow = detail ? copy.eyebrow : `${city.county || city.stateFull} · professionally installed micro-mesh`;

  return (
    head({ title, description: metaDescription, canonical, ogImage: `${SITE}/${city.hero}`, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero hero-guard"><div class="container"><div>
<p class="eyebrow">${esc(eyebrow)}</p>
<h1>Micro-Mesh Gutter Guards in ${esc(loc)}</h1>
<p class="lead">${esc(lead)}</p>
<div class="cta-row">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="#quote" class="btn btn-outline">Get Free Estimate</a>
</div>
<p class="hero-rating">Free on-site estimate &middot; owner-installed since ${FOUNDING_DATE}</p>
${cities.some((c) => c.slug === city.slug) ? `<p class="hero-rating">${NJ_HIC_BADGE}</p>` : ""}
</div></div></section>
<main id="main">
<section class="section"><div class="container">
<h2>Gutter guard installation for ${esc(city.name)} homes</h2>
${[...paragraphs, ...coreExtra].map((p) => `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(p)}</p>`).join("\n")}
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(townFactsLine(city))}${city.lead && city.paragraphs || city.slug === MOUNT_LAUREL_SLUG ? "" : ` ${esc(scheduleLine(city, miles))}`}</p><p style="max-width:75ch;margin-bottom:0.9rem">Comparing options for your ${esc(city.name)} home? Our <a href="/gutters">gutter guard installation</a> page covers guard types, typical pricing, Acorn financing and warranties. Alex gives every ${esc(city.name)} homeowner a free written estimate.</p>
${glanceSection(city, miles)}
</div></section>
${zoneSection(city)}
${priorityExtraSection(city)}
<section class="section"><div class="container">
<h2>${detail ? esc(copy.workTitle) : "Micro-mesh gutter guard work"}</h2>
<div class="ba-grid">
<figure class="ba-card">${jobImg(pair.before)}<span class="ba-chip">Before</span></figure>
<figure class="ba-card">${jobImg(pair.after)}<span class="ba-chip ba-chip-after">After</span></figure>
</div>
${pair.sameRoofline || pair.same ? `<p style="max-width:75ch">Same roofline, before and after micro-mesh gutter guards.</p>` : ""}
<div class="${grid.length === 1 ? "photo-grid photo-grid-one" : "photo-grid photo-grid-two"}">
${grid.map((photo) => `<figure class="ba-card">${jobImg(photo)}</figure>`).join("")}
</div>
</div></section>
${costDrivers(city)}
<section class="section section-alt"><div class="container">
<h2>${detail ? esc(copy.stepsTitle) : `How ${indefArticle(city.name)} ${esc(city.name)} gutter guard installation goes`}</h2>
<ol style="margin-top:1rem;padding-left:1.25rem;display:grid;gap:0.6rem;max-width:75ch">
${steps.map((step) => `<li>${esc(cleanCopy(step))}</li>`).join("")}
</ol>
<p style="max-width:75ch;margin-top:1rem">${esc(pick(BRAND_NOTES, city.slug, "bn"))}</p>
</div></section>
<section class="section"><div class="container">
<h2>Other gutter work in ${esc(city.name)}</h2>
<div class="service-grid">
${services
  .map((s) => {
    const isGuards = s.slug === "gutter-guards";
    const href = isGuards ? "/gutters" : s.slug === "permanent-outdoor-lighting" ? "/lighting" : `/${s.slug}`;
    const label = isGuards ? "Gutter guard installation" : s.shortName;
    const blurb = detail && copy.serviceBlurbs?.[s.slug] ? cleanCopy(copy.serviceBlurbs[s.slug]) : pick(SERVICE_BLURBS[s.slug] || [s.tagline], city.slug, "sb" + s.slug);
    return `<article class="service-card"><h3>${esc(s.shortName)}</h3><p>${esc(blurb)}</p><a class="link" href="${href}">${esc(label)} &rarr;</a></article>`;
  })
  .join("")}
</div>
<p style="max-width:75ch;margin-top:1rem">Comparing options? Read <a href="/gutter-cleaning-vs-guards-cost">gutter guards vs. regular gutter cleaning</a> or <a href="/best-gutter-guards-pine-needles-nj">the best gutter guards for pine needles</a>.</p>
</div></section>
${reviews.length ? `<section class="section section-alt"><div class="container"><h2>What our customers say on Google</h2>${reviewGrid(reviews)}</div></section>` : ""}
${nearbyLinksSection(city, county)}
<section class="section"><div class="container">
<h2>Gutter guard questions from ${esc(city.name)} homeowners</h2>
${faqBlock(faqs, { cityName: city.name, state: city.state })}
</div></section>
<section class="section section-alt" id="quote"><div class="container split">
<div>
<h2>Free gutter guard estimate in ${esc(loc)}</h2>
<p>The estimate is free, on site, and written down before any work is scheduled. Call ${PHONE} or send the form and Alex will set a time.</p>
<div class="cta-row" style="margin-top:1rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="mailto:${EMAIL}" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Email us</a>
</div>
</div>
<div>${quoteForm({ city, service: guards, heading: `Free estimate in ${city.name}` })}</div>
</div></section>
</main>` +
    footer()
  );
}

function serviceAreaTownHub(city) {
  return townGuardPage(city);
}

function countyIntroParagraphs(county) {
  const bits = [];
  if (county.slug === "camden-county-nj" && county.towns.includes(CHERRY_HILL_SLUG)) {
    bits.push(`CleanGutters Lighting is based in Cherry Hill. See the <a href="/service-areas/${CHERRY_HILL_SLUG}">Cherry Hill page</a> for micro-mesh installation in Kingston Estates, Barclay Farm, Woodcrest, Erlton and the rest of the township.`);
  }
  if (county.slug === "camden-county-nj" && county.towns.includes(HADDONFIELD_SLUG)) {
    bits.push(`Haddonfield is the borough on the west side of that route. See <a href="/service-areas/${HADDONFIELD_SLUG}">Haddonfield</a> for micro-mesh on Kings Highway, the Estate Section, Birdwood, West Haddonfield, and the streets around Hopkins Pond and Tavistock.`);
  }
  if (county.slug === "camden-county-nj" && county.towns.includes(VOORHEES_SLUG)) {
    bits.push(`Voorhees is the township east of Cherry Hill. See <a href="/service-areas/${VOORHEES_SLUG}">Voorhees</a> for Sturbridge Lakes, Alluvium, Kirkwood, Ashland, and the Echelon streets around Voorhees Town Center.`);
  }
  if (county.slug === "burlington-county-nj" && county.towns.includes(MOUNT_LAUREL_SLUG)) {
    bits.push(`Mount Laurel is the large township in the middle of this route. See <a href="/service-areas/${MOUNT_LAUREL_SLUG}">Mount Laurel</a> for micro-mesh installation in Bridlewood, Larchmont, Ramblewood, Rancocas Woods, Holiday Village and Laurel Acres.`);
  }
  if (county.slug === "burlington-county-nj" && county.towns.includes(MOORESTOWN_SLUG)) {
    bits.push(`Moorestown is the older township on the west side of the same county. See <a href="/service-areas/${MOORESTOWN_SLUG}">Moorestown</a> for Main Street, Stanwick, Lenola, Moorestown Estates, and Laurel Creek along Centerton Road.`);
  }
  if (county.slug === "burlington-county-nj" && county.towns.includes(MARLTON_SLUG)) {
    bits.push(`Marlton is the Evesham Township post office in the middle of this route. See <a href="/service-areas/${MARLTON_SLUG}">Marlton</a> for Kings Grant, Brush Hollow, Marlton Lakes, Heritage Village, and the Greentree corridor at Routes 70 and 73.`);
  }
  if (county.slug === "burlington-county-nj" && county.towns.includes(MEDFORD_SLUG)) {
    bits.push(`Medford is the wooded township on the Pine Barrens side. See <a href="/service-areas/${MEDFORD_SLUG}">Medford</a> for the Medford Lakes border, Taunton Lakes, Main Street, Birchwood Lakes, Deerbrook, and Centennial Lake.`);
  }
  return bits.map((p) => `<p style="max-width:75ch;margin-bottom:1.25rem">${p}</p>`).join("");
}

function countyTownLabel(_county, town) {
  return town.name;
}

function countyHub(county) {
  const canonical = `${SITE}/service-areas/county/${county.slug}`;
  const label = `${county.name}, ${county.state}`;
  const title = [`Gutter Guards in ${label} | Micro-Mesh Installation`, `Gutter Guards in ${label} | Micro-Mesh Installed`, `Gutter Guards in ${label} | Micro-Mesh`, `Gutter Guards in ${label}`].find((t) => t.length <= 60);
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/locations", item: `${SITE}/locations` },
    { name: label, href: canonical, item: canonical },
  ];
  const towns = county.towns.filter((slug) => KEPT_SLUGS.has(slug)).map((slug) => {
    const city = cities.find((c) => c.slug === slug);
    const name = city ? city.name : placeFromServiceAreaSlug(slug).replace(/, [A-Z]{2}$/, "");
    return { slug, name, city };
  });
  const business = {
    ...localBusinessSchema(null, canonical),
    areaServed: { "@type": "AdministrativeArea", name: `${county.name}, ${county.stateFull}` },
  };
  const jsonLdBlocks = [jsonLd(business), jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item }))))];
  return (
    head({ title, description: county.description, canonical, ogImage: `${SITE}/hero-friendly-gutter-protection.jpg`, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero"><div class="container" style="grid-template-columns:1fr"><div>
<p class="eyebrow">County service area &middot; ${esc(county.stateFull)}</p>
<h1>Gutter Guards in ${esc(label)}</h1>
${county.intro.map((p) => `<p class="lead">${esc(p)}</p>`).join("\n")}
<div class="cta-row"><a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a><a href="/locations" class="btn btn-outline">All service areas</a></div>
</div></div></section>
<main id="main"><section class="section"><div class="container">
<h2>${esc(county.name)} towns we serve</h2>${countyIntroParagraphs(county)}
<div class="service-grid">
${towns
  .map((t) => {
    const label = countyTownLabel(county, t);
    return `<article class="service-card"><h3>${esc(t.name)}, ${esc(county.state)}</h3><a class="link" href="/service-areas/${t.slug}">${esc(label)} &rarr;</a></article>`;
  })
  .join("")}
</div>
</div></section></main>` +
    footer()
  );
}

function locationGroups() {
  const stateOrder = ["NJ", "PA", "DE", "MD"];
  const stateName = { NJ: "New Jersey", PA: "Pennsylvania", DE: "Delaware", MD: "Maryland" };
  const listed = [];
  const seen = new Set();
  for (const city of [...cities, ...extraTowns.filter((c) => c.localFactsOnly), ...moreTowns]) {
    if (!KEPT_SLUGS.has(city.slug) || seen.has(city.slug)) continue;
    seen.add(city.slug);
    listed.push(city);
  }
  const states = [...new Set(listed.map((c) => c.state))].sort((a, b) => {
    const ia = stateOrder.indexOf(a);
    const ib = stateOrder.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  return states
    .map((state) => {
      const inState = listed.filter((c) => c.state === state);
      const counties = [...new Set(inState.map((c) => c.county))].sort((a, b) => a.localeCompare(b));
      const blocks = counties
        .map((county) => {
          const group = inState.filter((c) => c.county === county).sort((a, b) => a.name.localeCompare(b.name));
          const hubTown = group.find((c) => countyForTown.has(c.slug));
          const hub = hubTown ? countyForTown.get(hubTown.slug) : null;
          return `<h3 style="margin:1.5rem 0 1rem">${esc(county)}</h3>
${hub ? `<p style="margin-bottom:1rem"><a href="/service-areas/county/${hub.slug}" style="color:var(--brand-navy);font-weight:600;text-decoration:underline">All ${esc(hub.name)} towns we serve &rarr;</a></p>` : ""}
<div class="service-grid">
${group
  .map(
    (c) => `<article class="service-card"><h4 style="color:var(--brand-navy);font-size:1.15rem">${esc(c.name)}, ${esc(c.state)}</h4>${(c.zips || []).length ? `<p>${esc(c.zips.join(", "))}</p>` : ""}<a class="link" href="/service-areas/${c.slug}">Gutter guards in ${esc(c.name)} &rarr;</a></article>`
  )
  .join("")}
</div>`;
        })
        .join("\n");
      return `<h2 style="margin:2.5rem 0 0.5rem">${esc(stateName[state] || state)}</h2>\n${blocks}`;
    })
    .join("\n");
}

function locationsIndex() {
  const canonical = `${SITE}/locations`;
  const title = `Service Areas | ${BIZ_NAME}`;
  const description = `Gutter guards, seamless gutters, cleaning, and permanent LED lighting in ${KEPT_TOWNS.length} towns within 50 miles of Cherry Hill. Free estimate: ${PHONE}.`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Locations", href: canonical, item: canonical },
  ];
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(null, canonical)),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
  ];
  const html =
    head({ title, description, canonical, ogImage: `${SITE}/hero-friendly-gutter-protection.jpg`, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero"><div class="container"><div>
<p class="eyebrow">Priority service areas</p>
<h1>Cities we serve across NJ, PA &amp; DE</h1>
<p class="lead">These ${KEPT_TOWNS.length} town pages cover South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware, within 50 miles of our Cherry Hill base. Each one links to <a href="/gutters">gutter guard installation</a> for guard types, cost and financing.</p>
<div class="cta-row"><a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a><a href="/service-areas" class="btn btn-outline">All ${KEPT_TOWNS.length} towns</a></div>
</div><div>${quoteForm({ city: null, service: null, heading: "Not sure which city?", sub: "Tell us your address and we'll come to you." })}</div></div></section>
<main id="main"><section class="section"><div class="container">
<h2>Choose your city</h2>
${locationGroups()}
</div></section></main>` +
    footer();
  return html;
}

function blogGutterGuardsVsCleaning() {
  const canonical = `${SITE}/blog/gutter-guards-vs-cleaning-south-jersey`;
  const title = `Best Gutter Guards Near Me: Why South Jersey Upgrades`;
  const description = truncateWords(`Best gutter guards near me? See why South Jersey homeowners upgrade from cleaning to micro-mesh gutter guards. Call ${PHONE}.`);
  const ogImage = `${SITE}/hero-friendly-gutter-protection.jpg`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Blog", href: "/blog", item: `${SITE}/blog` },
    { name: "Best Gutter Guards Near Me", href: canonical, item: canonical },
  ];
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Best Gutter Guards Near Me: Why South Jersey Homeowners Are Upgrading",
    description,
    mainEntityOfPage: canonical,
    url: canonical,
    author: { "@type": "Organization", name: BIZ_NAME },
    publisher: { "@id": SITE + "/#business", "@type": "HomeAndConstructionBusiness", name: BIZ_NAME, logo: { "@type": "ImageObject", url: SITE + "/logo.png" } },
    image: ogImage,
    datePublished: "2026-08-21",
    dateModified: new Date().toISOString().slice(0, 10),
    keywords: "best gutter guards near me, gutter guards, gutter guard installation, micro mesh gutter guards, gutter guards vs cleaning",
  };
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(null, canonical)),
    jsonLd(articleSchema),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
  ];
  const html =
    head({ title, description, canonical, ogImage, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<article class="section" id="main"><div class="container" style="max-width:820px">
<p class="eyebrow">Gutter guards &middot; Buyer's guide</p>
<h1>Best Gutter Guards Near Me: Why South Jersey Homeowners Are Upgrading</h1>
<p class="lead">Between heavy oak pollen in the spring, severe summer storms, and thick autumn leaves across Camden and Burlington counties, South Jersey homes demand serious exterior maintenance. For homeowners in Cherry Hill, Voorhees, Marlton, and surrounding areas, the choice comes down to two options: paying for recurring manual cleanings or installing permanent <a href="/gutters">micro-mesh gutter guards</a>.</p>
<p>Here is an honest breakdown of costs, ladder safety risks, and long-term home protection.</p>

<h2>The True Cost of Manual Gutter Cleaning</h2>
<p>Most single-family homes in South Jersey require at least two thorough gutter cleanings per year \u2014 late spring after seed drop and late autumn after defoliation.</p>
<ul>
<li><strong>Average Cleaning Cost:</strong> $150 to $300 per visit (depending on home height and linear footage).</li>
<li><strong>Annual Cost:</strong> $300 to $600 a year for two cleanings.</li>
<li><strong>10-Year Out-of-Pocket:</strong> several thousand dollars, with no equity added to the home and a ladder trip every visit.</li>
</ul>
<p>If heavy pine needles or maple helicopters drop between visits, an unexpected downpour can still overflow clogged gutters, leading to fascia rot, landscape erosion, and basement seepage before the next scheduled visit.</p>

<h2>Why Micro-Mesh Gutter Guards Win</h2>
<p>Not all <a href="/gutters">gutter guards</a> perform equally. Cheap plastic covers, slotted vinyl shields, and large-gap wire mesh often trap debris on top or let fine pine needles and roof grit slip directly into the channel.</p>

<h3>1. Zero-Maintenance Filtration</h3>
<p>Medical-grade stainless steel micro-mesh \u2014 like <strong>LeafBlaster Pro by GutterGlove</strong> \u2014 blocks roof grit, pine needles and leaves and handles heavy rain.</p>

<h3>2. Eliminating Ladder Hazards</h3>
<p>A guard system ends the climbs to clear wet, rotting sludge.</p>

<h3>3. Preventing Costly Water Damage</h3>
<p>When gutters overflow in winter, water pools around foundations and freezes into destructive ice dams along the eaves. Micro-mesh guards ensure unrestricted flow directly to downspouts, preventing soffit rot and foundation cracking.</p>

<h2>The Verdict</h2>
<p>While regular cleaning spreads costs out in recurring increments, professional micro-mesh <a href="/gutters">gutter guard installation</a> is a one-time job. Homes that need frequent cleanings are the ones that notice the difference.</p>

<h2>Protect Your Home Today</h2>
<p>Ready to retire your ladder? <strong>${esc(BIZ_NAME)}</strong> provides professional micro-mesh gutter guard installation across South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware.</p>
<p>Call <a href="tel:${PHONE_TEL}"><strong>${PHONE}</strong></a> or <a href="#quote" class="btn btn-primary" style="margin-left:0.5rem">Request a free estimate</a> today.</p>

<div id="quote" style="margin-top:2rem">${quoteForm({ city: null, service: serviceMap["gutter-guards"], heading: "Get my free gutter guard estimate", sub: "Micro-mesh gutter guards \u2014 firm written quote." })}</div>
</div></article>` +
    footer();
  return html;
}

// Ryze publishes article JSON into content/blog via GitHub. Only slugs listed here are rendered as pages.
const RYZE_ARTICLE_SLUGS = [
  "permanent-roofline-lighting-installers-ranked-by-craftsmanship",
  "best-low-maintenance-gutter-guards-for-elderly-homeowners",
  "leafblaster-pro-product-review",
];

async function loadRyzeArticles() {
  const articles = [];
  for (const slug of RYZE_ARTICLE_SLUGS) {
    const file = resolve(ROOT, "content/blog", `${slug}.json`);
    if (!existsSync(file)) throw new Error(`Ryze article source missing: content/blog/${slug}.json`);
    const a = JSON.parse(await readFile(file, "utf8"));
    for (const key of ["slug", "title", "meta_title", "meta_description", "body_html", "published_at"]) {
      if (typeof a[key] !== "string" || !a[key].trim()) throw new Error(`Ryze article ${slug}: missing ${key}`);
    }
    if (a.slug !== slug) throw new Error(`Ryze article ${slug}: slug field is "${a.slug}"`);
    if (a.status !== "published") throw new Error(`Ryze article ${slug}: status is "${a.status}"`);
    const scripts = a.body_html.match(/<script\b[^>]*>/gi) || [];
    if (scripts.some((tag) => !/type="application\/ld\+json"/i.test(tag))) throw new Error(`Ryze article ${slug}: executable script in body`);
    if (/\son\w+\s*=|javascript:|<iframe|<object|<embed/i.test(a.body_html)) throw new Error(`Ryze article ${slug}: unsafe markup in body`);
    if (/<h1[\s>]/i.test(a.body_html)) throw new Error(`Ryze article ${slug}: body contains its own h1`);
    articles.push(a);
  }
  return articles;
}

const longDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "America/New_York" });

function ryzeArticlePage(a) {
  const canonical = `${SITE}/blog/${a.slug}`;
  const ogImage = a.image?.url || `${SITE}/hero-friendly-gutter-protection.jpg`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Blog", href: "/blog", item: `${SITE}/blog` },
    { name: a.title, href: `/blog/${a.slug}`, item: canonical },
  ];
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.meta_description,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    url: canonical,
    image: ogImage,
    datePublished: a.published_at,
    dateModified: a.updated_at || a.published_at,
    author: { "@type": "Organization", name: BIZ_NAME, url: SITE },
    publisher: { "@type": "Organization", name: BIZ_NAME, logo: { "@type": "ImageObject", url: SITE + "/logo.png" } },
    ...(a.primary_keyword ? { keywords: a.primary_keyword } : {}),
  };
  const jsonLdBlocks = [jsonLd(articleSchema), jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item }))))];
  return (
    head({ title: a.meta_title, description: a.meta_description, canonical, ogImage, jsonLdBlocks }).replace(
      '<meta property="og:type" content="website">',
      `<meta property="og:type" content="article">\n<meta property="article:published_time" content="${esc(a.published_at)}">\n<meta property="article:modified_time" content="${esc(a.updated_at || a.published_at)}">`
    ) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<main id="main"><article class="section"><div class="container" style="max-width:820px">
<h1>${esc(a.title)}</h1>
<p class="eyebrow">Published <time datetime="${esc(a.published_at)}">${esc(longDate(a.published_at))}</time></p>
${a.image?.url ? `<img src="${esc(a.image.url)}" alt="${esc(a.image.alt || a.title)}" style="width:100%;height:auto;border-radius:12px;margin:1rem 0 1.5rem">` : ""}
<div class="ryze-article">${a.body_html}</div>
${/gutter-guard/i.test(a.slug) ? `<p>See our <a href="/gutters">gutter guard installation</a> page for professionally installed micro-mesh and a free on-site estimate.</p>` : ""}${a.slug === "leafblaster-pro-product-review" ? `<p>See our <a href="/gutters">gutter guard installation</a> page for the micro-mesh we install, typical pricing, financing and a free on-site estimate.</p>
<p><a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a> <a href="/gutters#contact" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Get a Free Estimate</a></p>` : ""}
<p style="margin-top:2rem"><a href="/blog">&larr; Back to all articles</a></p>
</div></article></main>` +
    footer()
  );
}

function notFoundPage() {
  const title = `Page Not Found | ${BIZ_NAME}`;
  const description = "The page you requested could not be found.";
  return (
    head({ title, description, canonical: `${SITE}/404`, ogImage: `${SITE}/hero-friendly-gutter-protection.jpg`, jsonLdBlocks: [] })
      .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">') +
    header() +
    `<main id="main" class="section"><div class="container" style="max-width:720px;text-align:center">
<p class="eyebrow">404</p>
<h1>Page not found</h1>
<p>That page doesn't exist or may have moved.</p>
<p style="margin-top:1.5rem"><a href="/" class="btn btn-primary">Go to homepage</a> <a href="/blog" class="btn">Browse the blog</a></p>
</div></main>` +
    footer()
  );
}

async function listHtml(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) await listHtml(abs, out);
    else if (entry.isFile() && entry.name.endsWith(".html")) out.push(abs);
  }
  return out;
}

function readLastmods(xml) {
  const map = new Map();
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (block[1].match(/<loc>([^<]+)<\/loc>/) || [])[1];
    const last = (block[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || null;
    if (loc) map.set(loc, last);
  }
  return map;
}

async function sitemapXml(previousLastmod, touchedLocs) {
  const redirected = new Set(
    (await readFile(join(OUT, "_redirects"), "utf8"))
      .split("\n")
      .map((line) => line.trim().split(/\s+/))
      // Query-param rules (for example "/blog post=slug /blog/slug 301!") only redirect that query, not the whole path.
      .filter(([from, second]) => from && !from.startsWith("#") && !(second || "").includes("="))
      .map(([from]) => from.replace(/\/+$/, "") || "/")
  );
  const urls = [];
  for (const abs of await listHtml(OUT)) {
    const rel = relative(OUT, abs).replaceAll("\\", "/");
    if (rel === "404.html" || (rel.endsWith("/index.html") && rel !== "index.html")) continue;
    const path = rel === "index.html" ? "/" : "/" + rel.slice(0, -".html".length);
    if (redirected.has(path)) continue;
    const html = await readFile(abs, "utf8");
    const head = html.split(/<\/head>/i)[0];
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(head)) continue;
    const canonicals = [...head.matchAll(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]);
    const loc = SITE + path;
    if (canonicals.length !== 1 || canonicals[0] !== loc) continue;
    const modified = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})/) || html.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/);
    let lastmod = previousLastmod.has(loc) ? previousLastmod.get(loc) : modified ? modified[1] : null;
    if (REFRESH_DEC11.has(loc)) lastmod = "2026-12-11";
    else if (REWRITE_DEC9.has(loc) || /\/service-areas\/[^/]+$/.test(loc) && !loc.includes("/county/")) lastmod = "2026-12-09";
    else if (CORE_TOWN_REFRESH.has(loc)) lastmod = "2026-12-07";
    else if (NEW_SITEMAP_LOCS.has(loc)) lastmod = "2026-12-09";
    else if (touchedLocs.has(loc)) lastmod = "2026-12-05";
    urls.push({ loc, lastmod });
  }
  urls.sort((a, b) => (a.loc === SITE + "/" ? -1 : b.loc === SITE + "/" ? 1 : a.loc.localeCompare(b.loc)));
  const body = urls
    .map((u) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function robotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /_restore/

Sitemap: ${SITE}/sitemap.xml
`;
}

const CORE_TOWN_REFRESH = new Set(
  [
    "cherry-hill-nj",
    "voorhees-nj",
    "mount-laurel-nj",
    "marlton-nj",
    "moorestown-nj",
    "haddonfield-nj",
    "medford-nj",
    "philadelphia-pa",
    "bensalem-pa",
    "wilmington-de",
    "princeton-nj",
    "toms-river-nj",
  ].map((slug) => `${SITE}/service-areas/${slug}`)
);

const NEW_SITEMAP_LOCS = new Set(
  [
    "allentown-pa",
    "lancaster-pa",
    "harrisburg-pa",
    "hampton-nj",
    "williamstown-nj",
    "vineland-nj",
    "gloucester-township-nj",
    "winslow-township-nj",
    "deptford-nj",
    "franklin-township-nj",
    "pennsville-nj",
    "pittsgrove-nj",
    "penns-grove-nj",
    "pilesgrove-nj",
    "millville-nj",
    "bridgeton-nj",
    "upper-deerfield-nj",
    "maurice-river-nj",
    "fairfield-nj",
    "galloway-nj",
    "pleasantville-nj",
    "lower-township-nj",
    "upper-township-nj",
    "dennis-township-nj",
    "ewing-nj",
    "east-windsor-nj",
    "lakewood-nj",
    "berkeley-township-nj",
    "collegeville-pa",
    "furlong-pa",
    "easton-pa",
    "coatesville-pa",
    "wyomissing-pa",
    "haverford-pa",
    "radnor-pa",
    "ridley-pa",
    "marple-pa",
    "tredyffrin-pa",
    "west-goshen-pa",
    "uwchlan-pa",
    "east-goshen-pa",
    "lower-merion-pa",
    "abington-pa",
    "cheltenham-pa",
    "horsham-pa",
    "middletown-bucks-pa",
    "northampton-township-pa",
    "falls-township-pa",
    "warminster-pa",
    "reading-pa",
    "spring-berks-pa",
    "exeter-pa",
    "muhlenberg-pa",
    "cumru-pa",
    "amity-pa",
    "manheim-township-pa",
    "east-hempfield-pa",
    "manor-township-pa",
    "warwick-lancaster-pa",
    "lancaster-township-pa",
    "lower-macungie-pa",
    "whitehall-pa",
    "upper-macungie-pa",
    "south-whitehall-pa",
    "north-whitehall-pa",
    "bethlehem-pa",
    "bethlehem-township-pa",
    "palmer-township-pa",
    "forks-township-pa",
    "hanover-northampton-pa",
    "lower-paxton-pa",
    "derry-township-pa",
    "susquehanna-township-pa",
    "swatara-township-pa",
    "west-hanover-pa",
    "hockessin-de",
    "pike-creek-de",
  ].map((slug) => `${SITE}/service-areas/${slug}`)
);

// Dec 9, 2026: new town pages (north/central NJ, more PA, Dover DE) and new topic pages.
for (const t of newTowns) {
  if (!["collingswood-nj", "king-of-prussia-pa"].includes(t.slug)) NEW_SITEMAP_LOCS.add(`${SITE}/service-areas/${t.slug}`);
}
for (const t of moreTowns) NEW_SITEMAP_LOCS.add(`${SITE}/service-areas/${t.slug}`);
for (const path of ["/gutter-guards-cost", "/types-of-gutter-guards"]) NEW_SITEMAP_LOCS.add(SITE + path);
// Dec 11, 2026: generic gutter guard SEO upgrade. /gutters, the homepage and the seven core town pages were
// updated, and the LeafBlaster Pro review became a static page (was only rendered client-side by Soro).
NEW_SITEMAP_LOCS.add(SITE + "/blog/leafblaster-pro-product-review");
const REFRESH_DEC11 = new Set(
  [
    "/",
    "/gutters",
    "/blog/leafblaster-pro-product-review",
    ...Object.keys(CORE_CTR_META).map((slug) => `/service-areas/${slug}`),
  ].map((path) => SITE + path)
);
const REWRITE_DEC9 = new Set(
  ["/", "/gutters", "/service-areas", "/locations", "/gutter-cleaning", "/gutter-cleaning-vs-guards-cost", "/best-gutter-guards-pine-needles-nj", "/gutter-guards-cost", "/types-of-gutter-guards"].map((p) => (p === "/" ? SITE + "/" : SITE + p))
);

// Pages retired because they were cost or ROI articles built on unsourced figures.
const RETIRED_SITEMAP_LOCS = new Set(
  [
    "/permanent-lights-cost-south-jersey",
    "/permanent-lights-vs-christmas-lights",
    "/gutter-guard-roi-south-jersey",
    "/permanent-lighting-home-value",
    "/led-outdoor-lighting-energy-savings-guide",
    "/hurricane-season-gutter-guards-nj-2026",
    "/gutter-guards-mosquito-prevention",
    "/ladder-safety-gutters-lighting",
    "/south-jersey-storm-season-gutter-prep",
  ].map((path) => SITE + path)
);

const SITEMAP_TOUCHED_PATHS = [
  "/gutter-services",
  "/services",
  "/lighting",
  "/service-areas/county/camden-county-nj",
  "/service-areas/county/burlington-county-nj",
  "/service-areas/county/gloucester-county-nj",
  "/service-areas/collingswood-nj",
  "/4th-july-led-lighting-nj",
  "/oelo-lighting-color-themes",
  "/july-gutter-guard-install-nj",
  "/permanent-vs-traditional-lighting",
  "/summer-backyard-led-lighting",
  "/gutter-guard-roi-south-jersey",
  "/pine-needles-gutters-micro-mesh-solution",
  "/gutter-repair",
  "/top-5-gutter-guard-mistakes-nj-homeowners",
  "/oelo-vs-gemstone-vs-trimlight",
];

// ---------------------------------------------------------------------------
// Topic pages (Dec 9, 2026). Search demand, NJ+PA+DE monthly (Google Ads Keyword Planner):
// cost cluster ~850 (gutter guards cost 260, installation cost 260, price 260, how much 70);
// types ~1,000 (screens 260, brush 170, foam 110, types 110, micro mesh 720 shared with towns);
// pine needles 90; are gutter guards worth it 110; gutter cleaning service 3,600.
// Prices used here are the ranges already published on this site; nothing new is promised.
// ---------------------------------------------------------------------------

function topicPage({ path, title, description, h1, eyebrow, lead, body, faqs, crumb, related = [] }) {
  if (title.length > 60) throw new Error(`Title over 60 for ${path}: ${title.length}`);
  if (description.length > 160) throw new Error(`Description over 160 for ${path}: ${description.length}`);
  const canonical = `${SITE}/${path}`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Gutter Guards", href: "/gutters", item: `${SITE}/gutters` },
    { name: crumb, href: canonical, item: canonical },
  ];
  const guards = serviceMap["gutter-guards"];
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    description,
    mainEntityOfPage: canonical,
    url: canonical,
    author: { "@type": "Organization", name: BIZ_NAME },
    publisher: { "@id": SITE + "/#business", "@type": "HomeAndConstructionBusiness", name: BIZ_NAME },
    datePublished: "2026-12-09",
    dateModified: "2026-12-09",
  };
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(null, canonical)),
    jsonLd(article),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(faqs, {})),
  ];
  const relatedHtml = related.length
    ? `<section class="section section-alt"><div class="container"><h2>Keep reading</h2><div class="service-grid">${related
        .map(([href, name, blurb]) => `<article class="service-card"><h3>${esc(name)}</h3><p>${esc(blurb)}</p><a class="link" href="${href}">${esc(name)} &rarr;</a></article>`)
        .join("")}</div></div></section>`
    : "";
  return (
    head({ title, description, canonical, ogImage: `${SITE}/hero-friendly-gutter-protection.jpg`, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero hero-guard"><div class="container"><div>
<p class="eyebrow">${esc(eyebrow)}</p>
<h1>${esc(h1)}</h1>
<p class="lead">${esc(lead)}</p>
<div class="cta-row">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="#quote" class="btn btn-outline">Get Free Estimate</a>
</div>
<p class="hero-rating">Free on-site estimate &middot; owner-installed since ${FOUNDING_DATE}</p>
</div></div></section>
<main id="main">
${body}
<section class="section"><div class="container">
<h2>Common questions</h2>
${faqBlock(faqs, {})}
</div></section>
${relatedHtml}
<section class="section section-alt" id="quote"><div class="container split">
<div>
<h2>Get a free gutter guard estimate</h2>
<p>Alex inspects and measures your gutters, explains the options and writes the price before anything is scheduled. Serving South Jersey, Philadelphia and Southeastern Pennsylvania, and Delaware. Call ${PHONE}.</p>
<div class="cta-row" style="margin-top:1rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="/service-areas" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Find your town</a>
</div>
</div>
<div>${quoteForm({ city: null, service: guards, heading: "Free gutter guard estimate" })}</div>
</div></section>
</main>` +
    footer()
  );
}

const P = (t) => `<p style="max-width:75ch;margin-bottom:0.9rem">${t}</p>`;
const SEC = (h, inner, alt = false) => `<section class="section${alt ? " section-alt" : ""}"><div class="container">\n<h2>${h}</h2>\n${inner}\n</div></section>`;
const UL = (items) => `<ul style="max-width:75ch;padding-left:1.25rem;display:grid;gap:0.45rem;margin-bottom:0.9rem">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const TABLE = (head, rows) =>
  `<div style="overflow-x:auto;margin:1rem 0"><table style="width:100%;border-collapse:collapse;min-width:640px"><thead><tr>${head
    .map((h) => `<th style="text-align:left;padding:0.6rem;border-bottom:2px solid var(--brand-navy)">${h}</th>`)
    .join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td style="padding:0.6rem;border-bottom:1px solid #e5e7eb;vertical-align:top">${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

const TOWN_LINKS = `<p style="max-width:75ch">Local pages: <a href="/service-areas/cherry-hill-nj">Cherry Hill</a>, <a href="/service-areas/mount-laurel-nj">Mount Laurel</a>, <a href="/service-areas/princeton-nj">Princeton</a>, <a href="/service-areas/philadelphia-pa">Philadelphia</a>, <a href="/service-areas/doylestown-pa">Doylestown</a>, <a href="/service-areas/wilmington-de">Wilmington</a> and <a href="/service-areas">every other town we serve</a>.</p>`;

function costGuidePage() {
  const faqs = [
    { q: "How much do gutter guards cost?", a: "For an average home with about 200 to 250 feet of gutter, professionally installed micro-mesh usually costs around $2,000 to $4,000 in New Jersey, Pennsylvania and Delaware. Taller homes, steep roofs, complicated rooflines and gutters that need repair cost more. The exact price comes from an on-site measurement." },
    { q: "Why do gutter guard quotes vary so much?", a: "Quotes differ in footage measured, guard type, whether repairs and downspout work are included, and how the price is presented. Ask every company for the measured footage, the guard material, what repairs are included and what the warranty covers, in writing." },
    { q: "Are cheaper gutter guards worth it?", a: "Screens, foam and brush inserts cost much less up front, but they let fine debris through or hold it, so the gutters still need cleaning. Micro-mesh costs more because it makes the gutters maintenance-free." },
    { q: "Is the gutter guard estimate free?", a: "Yes. CleanGutters Lighting estimates are free and done on site. Alex inspects the gutters, measures every run and writes the price before anything is scheduled." },
    { q: "Do I need new gutters before getting guards?", a: "Usually not. If the gutters pitch correctly and are firmly attached, guards go on the existing gutters. Sections that are failing are repaired or replaced first and listed separately on the estimate." },
    { q: "How should I compare gutter guards with cleaning?", a: "It depends on how often the gutters need cleaning. Cleaning is a recurring visit and a ladder trip each time. A guard is a one-time installation. If the trees are light and one cleaning a year is enough, cleaning can be the better choice, and Alex will say so." },
  ];
  const body =
    SEC(
      "The short answer",
      P("For a typical house with about 200 to 250 feet of gutter, professionally installed stainless micro-mesh gutter guards usually cost around <strong>$2,000 to $4,000</strong>. That range covers most homes we see across South Jersey, the Philadelphia suburbs, the Lehigh Valley and Berks, and Delaware.") +
        P("No honest installer can give you an exact number over the phone, because gutter guard pricing depends on the house. What follows are the things that move the price, so you can read any estimate, ours or anyone else's, and know what you are paying for.") +
        P("Want the number for your house? The <a href=\"#quote\">estimate is free</a> and done on site.")
    ) +
    SEC(
      "What drives gutter guard cost",
      UL([
        "<strong>Linear feet of gutter.</strong> This is the biggest factor. A ranch might have 150 feet; a large colonial with porches and a garage can have 300 or more.",
        "<strong>Height and roof pitch.</strong> Two- and three-story eaves and steep roofs take more setup and more time on the ladder.",
        "<strong>Roofline complexity.</strong> Valleys, dormers, porch roofs and inside corners each need cutting and fitting.",
        "<strong>Gutter condition.</strong> Loose hangers, leaking seams, backward pitch or soft fascia should be fixed before a guard goes on. A good estimate lists those repairs on separate lines.",
        "<strong>Downspouts.</strong> Clogged or undersized downspouts are flushed or upsized so the gutter can drain as fast as the mesh lets water in.",
        "<strong>Guard type.</strong> Screens and foam are the cheapest up front. Stainless micro-mesh costs more and lasts longer. See <a href=\"/types-of-gutter-guards\">types of gutter guards compared</a>.",
        "<strong>Roof type.</strong> Slate, tile, cedar or metal roofs may need a different mounting method than asphalt shingles.",
      ]),
      true
    ) +
    SEC(
      "Gutter guard cost by type",
      P("These are relative costs for the guard types you will see quoted. Exact prices vary by house and installer.") +
        TABLE(
          ["Guard type", "Up-front cost", "Fine debris and pine needles", "Ongoing maintenance"],
          [
            ["Stainless micro-mesh, professionally installed", "Highest of the common types", "Blocks them", "None (maintenance-free)"],
            ["Reverse-curve / solid cover", "High", "Can let fine debris in at the lip", "Debris can build inside over time"],
            ["Perforated aluminum or vinyl screen", "Low to moderate", "Needles and seeds pass through", "Regular cleaning still needed"],
            ["Foam insert", "Low", "Debris sits on and in the foam", "Needs removal and cleaning"],
            ["Brush insert", "Low", "Needles and leaves tangle in the bristles", "Needs pulling and cleaning"],
          ]
        )
    ) +
    SEC(
      "Gutter guards vs. paying for cleanings",
      P("Professional gutter cleaning in our area usually runs about $150 to $300 per visit, depending on the house. Most homes under trees need at least two cleanings a year, and homes under pines or heavy oak canopy often need more.") +
        P("Guards cost more up front, but they replace that recurring bill and the ladder trips that come with it. Whether they pay off for your house depends on how many trees are overhead and how often you are cleaning now. The full comparison is in <a href=\"/gutter-cleaning-vs-guards-cost\">gutter guards vs. regular gutter cleaning</a>.") +
        P("If your house sits in the open with little debris, regular <a href=\"/gutter-cleaning\">gutter cleaning</a> may be the better deal, and we will tell you that at the estimate."),
      true
    ) +
    SEC(
      "How to compare gutter guard quotes",
      UL([
        "Ask for the measured footage, so you are comparing the same house.",
        "Ask what the guard is made of: stainless micro-mesh, aluminum screen, plastic or foam.",
        "Ask whether cleaning, repairs and downspout work are included or extra.",
        "Ask who will do the installation: the person who measured, or someone you have not met.",
        "Get the warranty terms in writing, both for the product and for the workmanship.",
      ]) +
        P("Every CleanGutters Lighting estimate is free, on site and written by the owner, Alex, who also does the installation. Micro-mesh jobs carry a lifetime transferable workmanship warranty in writing and the manufacturer's limited parts warranty on the mesh.") +
        P("Looking for Cherry Hill specifically? See <a href=\"/gutter-guard-cost-cherry-hill-nj\">gutter guard cost in Cherry Hill, NJ</a>.") +
        TOWN_LINKS
    );
  return topicPage({
    path: "gutter-guards-cost",
    title: "Gutter Guards Cost in NJ, PA & DE | 2026 Price Guide",
    description: "How much do gutter guards cost? Most homes run $2,000-$4,000 installed in NJ, PA and DE. Free estimate: 856-874-6640.",
    h1: "How Much Do Gutter Guards Cost in New Jersey, Pennsylvania and Delaware?",
    eyebrow: "Gutter guard cost guide · 2026",
    lead: "Most homes with 200 to 250 feet of gutter pay about $2,000 to $4,000 for professionally installed micro-mesh. Here is what moves that number, and how to compare quotes.",
    body,
    faqs,
    crumb: "Gutter Guard Cost",
    related: [
      ["/types-of-gutter-guards", "Types of gutter guards", "Micro-mesh vs. screens, foam and brush guards."],
      ["/gutter-cleaning-vs-guards-cost", "Guards vs. cleaning", "Are gutter guards worth it compared with regular cleanings?"],
      ["/best-gutter-guards-pine-needles-nj", "Best guards for pine needles", "What works under pines, and what does not."],
    ],
  });
}

function typesPage() {
  const faqs = [
    { q: "What is the best type of gutter guard?", a: "For most homes under trees, stainless steel micro-mesh. It blocks leaves, pine needles, seeds and roof grit while letting rain through, so the gutter stays maintenance-free. Cheaper types cost less up front but usually still need cleaning." },
    { q: "What is a micro-mesh gutter guard?", a: "A panel of fine stainless steel mesh on a rigid frame that is fastened to the gutter and tucked under the edge of the roof. The openings are small enough to keep out pine needles and shingle grit, and water passes through by surface tension." },
    { q: "Do foam gutter guards work?", a: "Foam inserts keep large leaves out at first, but small debris settles on and into the foam, and seeds can sprout in it. Most foam inserts need to be pulled out and cleaned or replaced." },
    { q: "Are brush gutter guards any good?", a: "Brush inserts are cheap and easy to install, but leaves and needles tangle in the bristles. They have to be pulled and cleaned, which is close to the work of cleaning the gutter." },
    { q: "What about gutter screens?", a: "Perforated aluminum or vinyl screens stop large leaves, but pine needles, seeds and grit go through the holes. Some plastic screens warp in heat or crack in cold." },
    { q: "Do reverse-curve gutter covers work?", a: "Reverse-curve or solid covers guide water around a curved lip into the gutter. They can work well on some roofs, but in very heavy rain water can overshoot the lip, and fine debris can still get in over time." },
  ];
  const body =
    SEC(
      "Gutter guard types at a glance",
      TABLE(
        ["Type", "How it works", "Pine needles and seeds", "Winter", "Typical maintenance"],
        [
          ["<strong>Stainless micro-mesh</strong>", "Fine stainless mesh on a rigid frame, fastened to the gutter", "Blocked", "Rigid; snow slides off", "None (maintenance-free)"],
          ["Reverse-curve / solid cover", "Water follows a curved lip into a slot", "Fine debris can enter at the slot", "Can ice at the lip", "Periodic cleaning inside"],
          ["Screen (aluminum or vinyl)", "Perforated sheet over the gutter", "Pass through", "Plastic can crack", "Regular cleaning"],
          ["Foam insert", "Foam block sits in the gutter", "Collect on and in foam", "Holds water and ice", "Remove and clean"],
          ["Brush insert", "Bristle brush sits in the gutter", "Tangle in bristles", "Holds debris", "Pull and clean"],
        ]
      )
    ) +
    SEC(
      "Micro-mesh gutter guards",
      P("Micro-mesh is the type we install, and it is the type most homeowners in tree-heavy parts of New Jersey, Pennsylvania and Delaware end up with after trying something cheaper. A stainless steel mesh with very small openings sits on a rigid aluminum frame. The frame screws to the front of the gutter and tucks under the first course of shingles, so the guard follows the roof line and does not lift in wind.") +
        P("Because the openings are so small, pine needles, maple seeds, oak flowers and shingle grit stay on top, where they dry and blow off. Water passes through the mesh and into the gutter. That is what makes micro-mesh maintenance-free.") +
        P("The trade-off is cost: professionally installed micro-mesh costs more than screens or inserts. See the <a href=\"/gutter-guards-cost\">gutter guard cost guide</a> for typical ranges.")
    ) +
    SEC(
      "Screens",
      P("Gutter screens are perforated sheets of aluminum, steel or vinyl laid over the gutter. They keep out large leaves and are inexpensive. The holes are big enough that pine needles, seeds and grit go through, and that debris builds up in the gutter where you cannot see it. Plastic screens can warp in summer heat and crack in winter. Screens can be a reasonable choice for a home with only a few large-leaf trees and no pines."),
      true
    ) +
    SEC(
      "Foam inserts",
      P("Foam guards are triangular blocks that sit inside the gutter. They are among the cheapest options and easy to put in. Over time, small debris settles on top of and into the foam, water slows, and seeds can sprout. In winter, wet foam can hold ice. Most foam inserts need to be pulled out and cleaned or replaced every few years.")
    ) +
    SEC(
      "Brush inserts",
      P("Brush guards look like large bottle brushes laid in the gutter. They are simple and cheap, and they stop some leaves. Needles and leaves tangle in the bristles, though, so the brushes have to be pulled out and cleaned, which is close to the work of cleaning the gutter itself."),
      true
    ) +
    SEC(
      "Reverse-curve and solid covers",
      P("Reverse-curve covers are solid panels with a rounded front edge. Water follows the curve into a narrow slot while leaves slide off. They can work well on some roofs. In very heavy rain, water can run past the curve instead of into the gutter, and fine debris can get into the slot over time. They are also more visible from the street than a flat micro-mesh guard.")
    ) +
    SEC(
      "Which type is right for your house?",
      UL([
        "<strong>Pine trees nearby:</strong> micro-mesh. Needles go through screens and tangle in brushes. See <a href=\"/best-gutter-guards-pine-needles-nj\">best gutter guards for pine needles</a>.",
        "<strong>Heavy oak and maple canopy:</strong> micro-mesh, because the spring seeds and flowers are what clog screens.",
        "<strong>Two-story or hard-to-reach gutters:</strong> micro-mesh, since the point is to stop climbing ladders.",
        "<strong>Few trees, one-story house:</strong> a screen or regular <a href=\"/gutter-cleaning\">gutter cleaning</a> may be enough.",
      ]) +
        P("Not sure? Alex will look at your trees and gutters during a free estimate and tell you honestly which option makes sense.") +
        TOWN_LINKS,
      true
    );
  return topicPage({
    path: "types-of-gutter-guards",
    title: "Types of Gutter Guards: Micro-Mesh vs Screens, Foam",
    description: "Micro-mesh vs. screens, foam, brush and reverse-curve gutter guards: debris, pine needles, winter and upkeep. Free estimate in NJ, PA, DE: 856-874-6640.",
    h1: "Types of Gutter Guards Compared: Micro-Mesh vs. Screens, Foam and Brushes",
    eyebrow: "Gutter guard buyer's guide",
    lead: "Five kinds of gutter guards are sold for homes in our area. Here is how each one works, what it does with leaves and pine needles, and how much upkeep it still needs.",
    body,
    faqs,
    crumb: "Types of Gutter Guards",
    related: [
      ["/gutter-guards-cost", "Gutter guard cost", "What professionally installed micro-mesh usually costs, and why."],
      ["/best-gutter-guards-pine-needles-nj", "Best guards for pine needles", "Why needles beat most guard types."],
      ["/gutters", "Gutter guard installation", "How Alex installs micro-mesh on your gutters."],
    ],
  });
}

function pineNeedlesPage() {
  const faqs = [
    { q: "What is the best gutter guard for pine needles?", a: "Stainless steel micro-mesh. Its openings are smaller than a pine needle, so needles stay on top and blow or wash off instead of falling into the gutter or tangling in the guard." },
    { q: "Do gutter guards work with pine trees?", a: "The right type does. Screens let needles through, foam holds them, and brushes tangle them. Micro-mesh is the type that keeps needles out." },
    { q: "Will needles pile up on top of micro-mesh?", a: "On low-pitch roofs under heavy pines, some needles can rest on the mesh until wind or rain moves them." },
    { q: "When do pine trees drop needles?", a: "Pines shed some needles all year, with heavier drops in late summer and fall. That is why homes under pines often need gutter cleaning more than twice a year." },
    { q: "Do you install pine-needle gutter guards outside the Pinelands?", a: "Yes. We install micro-mesh across South Jersey, Philadelphia and Southeastern Pennsylvania, and northern Delaware, including shore towns with pines and Delaware towns with loblolly pines." },
  ];
  const body =
    SEC(
      "Why pine needles beat most gutter guards",
      P("A pine needle is long, thin and stiff. It is narrow enough to slide through the holes in a screen, stiff enough to stand up in foam, and the right shape to tangle in a brush insert. Once a few needles get into the gutter, they knit into a mat that traps water and everything else that falls on it.") +
        P("That is why so many homeowners under pines say their gutter guards \"didn't work.\" Usually the guard was the wrong type for needles.")
    ) +
    SEC(
      "Gutter guards ranked for pine needles",
      TABLE(
        ["Rank", "Guard type", "With pine needles"],
        [
          ["1", "<strong>Stainless micro-mesh</strong>", "Openings are smaller than a needle. Needles stay on top and dry, then blow or wash off."],
          ["2", "Reverse-curve cover", "Keeps many needles out, but fine needles can work into the slot over time."],
          ["3", "Perforated screen", "Needles slide through the holes and collect underneath."],
          ["4", "Foam insert", "Needles stick into the foam and hold debris and water."],
          ["5", "Brush insert", "Needles tangle in the bristles; the brush has to be pulled and cleaned."],
        ]
      ) + P("More detail on each type is in <a href=\"/types-of-gutter-guards\">types of gutter guards compared</a>."),
      true
    ) +
    SEC(
      "Where pine needles are the main problem",
      UL([
        "<strong>South Jersey Pinelands:</strong> pitch pine and scrub oak around <a href=\"/service-areas/medford-nj\">Medford</a>, <a href=\"/service-areas/marlton-nj\">Marlton</a>, <a href=\"/service-areas/hammonton-nj\">Hammonton</a>, <a href=\"/service-areas/jackson-nj\">Jackson</a> and <a href=\"/service-areas/toms-river-nj\">Toms River</a>.",
        "<strong>Jersey Shore and the bay towns we publish:</strong> yard pines and wind-blown needles in <a href=\"/service-areas/brick-nj\">Brick</a>, <a href=\"/service-areas/howell-nj\">Howell</a> and <a href=\"/service-areas/toms-river-nj\">Toms River</a>.",
        "<strong>Delaware:</strong> loblolly pines in <a href=\"/service-areas/middletown-de\">Middletown</a> and <a href=\"/service-areas/newark-de\">Newark</a>.",
      ])
    ) +
    SEC(
      "How we install micro-mesh under pines",
      UL([
        "Clean out the existing needle mat and flush every downspout.",
        "Check pitch, hangers and seams, since needle mats often hide sagging and rust.",
        "Fasten stainless micro-mesh to the gutter and tuck it under the first shingle course so needles cannot slip in behind it.",
        "Water-test every run before leaving.",
      ]) +
        P("Cost depends on footage, height and repairs. See the <a href=\"/gutter-guards-cost\">gutter guard cost guide</a>, or <a href=\"#quote\">book a free estimate</a>. For more on the needle problem itself, read <a href=\"/pine-needles-gutters-micro-mesh-solution\">why pine needles get through gutter screens</a>."),
      true
    );
  return topicPage({
    path: "best-gutter-guards-pine-needles-nj",
    title: "Best Gutter Guards for Pine Needles | NJ, PA & DE",
    description: "The best gutter guards for pine needles are stainless micro-mesh. See how screens, foam and brushes compare. Free estimate in NJ, PA and DE: 856-874-6640.",
    h1: "Best Gutter Guards for Pine Needles",
    eyebrow: "Gutter guards for pine trees",
    lead: "Pine needles slip through screens, stick in foam and tangle in brushes. Stainless micro-mesh is the guard type that keeps them out. Here is how the options compare.",
    body,
    faqs,
    crumb: "Gutter Guards for Pine Needles",
    related: [
      ["/types-of-gutter-guards", "Types of gutter guards", "Micro-mesh vs. screens, foam and brush guards."],
      ["/gutter-guards-cost", "Gutter guard cost", "What drives the price of micro-mesh."],
      ["/gutters", "Gutter guard installation", "How Alex installs micro-mesh."],
    ],
  });
}

function guardsVsCleaningPage() {
  const faqs = [
    { q: "Are gutter guards worth it?", a: "For most homes under trees, yes. Micro-mesh replaces repeated cleanings and ladder trips and keeps gutters draining in storms. For a house in the open with little debris, regular cleaning can be the cheaper choice." },
    { q: "How often should gutters be cleaned without guards?", a: "At least twice a year for most homes with trees nearby, usually late spring and late fall. Homes under pines or heavy oak canopy may need more." },
    { q: "Do gutter guards end routine gutter cleaning?", a: "Yes. Micro-mesh gutter guards are maintenance-free." },
    { q: "How much does gutter cleaning cost compared with guards?", a: "Professional cleaning in our area usually runs about $150 to $300 per visit. Professionally installed micro-mesh for an average home usually runs about $2,000 to $4,000 once." },
    { q: "Can you clean my gutters now and quote guards later?", a: "Yes. Gutter cleaning is a separate service, and we can quote guards at the same visit if you want to compare." },
  ];
  const body =
    SEC(
      "The honest comparison",
      P("Gutters have to be clear to work. You can keep them clear by paying for cleanings, by cleaning them yourself, or by installing a guard that keeps debris out. Which is cheaper over time depends on your trees, your roof height and how often you are cleaning now.") +
        TABLE(
          ["", "Regular cleaning", "Micro-mesh gutter guards"],
          [
            ["Up-front cost", "None", "About $2,000 to $4,000 for an average home, installed"],
            ["Ongoing cost", "About $150 to $300 per professional visit", "None"],
            ["Visits per year", "At least 2 for most homes with trees; more under pines", "None needed in normal use"],
            ["Between visits", "Gutters fill again; storms can overflow", "Gutters stay open"],
            ["Ladder trips", "Every cleaning", "Installation day"],
          ]
        )
    ) +
    SEC(
      "Doing the math for your house",
      P("Start with what you spend now. Two professional cleanings a year at $150 to $300 each is $300 to $600 a year. Three or four cleanings, common under pines or big oaks, is $450 to $1,200 a year.") +
        P("Compare that with a one-time micro-mesh installation in the $2,000 to $4,000 range. The more often your gutters need cleaning, the more ladder trips a guard replaces. If you only need one light cleaning a year, cleaning can be the better choice, and we will tell you that.") +
        P("Cost is not the only factor. Overflowing gutters drop water at the foundation, soak fascia boards and, in winter, freeze at the eaves. And every cleaning is a ladder trip, which is the reason many homeowners call in the first place.") +
        P("The full breakdown of what drives guard pricing is in the <a href=\"/gutter-guards-cost\">gutter guard cost guide</a>."),
      true
    ) +
    SEC(
      "When regular cleaning makes more sense",
      UL([
        "Your house has few or no trees nearby.",
        "It is a one-story home you can safely clean yourself.",
        "The gutters are near the end of their life and need replacing first. In that case, consider <a href=\"/seamless-gutters\">seamless gutters</a> and guards together.",
      ]) +
        P("If that is your house, book <a href=\"/gutter-cleaning\">gutter cleaning</a> instead. It includes a downspout flush and notes on any repairs.")
    ) +
    SEC(
      "When gutter guards make more sense",
      UL([
        "Trees overhang the roof, especially pines, oaks or maples.",
        "The gutters are on a two-story or steep roof.",
        "You are cleaning more than twice a year, or the gutters overflow between cleanings.",
        "You would rather not climb a ladder or schedule cleanings every season.",
      ]) +
        P("Micro-mesh is the guard type that actually makes gutters maintenance-free. Read <a href=\"/types-of-gutter-guards\">how micro-mesh compares with screens, foam and brushes</a>, then <a href=\"#quote\">book a free estimate</a>.") +
        TOWN_LINKS,
      true
    );
  return topicPage({
    path: "gutter-cleaning-vs-guards-cost",
    title: "Are Gutter Guards Worth It? Guards vs. Gutter Cleaning",
    description: "Gutter guards vs. regular cleaning: what each costs and when cleaning is enough. Free estimate: 856-874-6640.",
    h1: "Are Gutter Guards Worth It? Gutter Guards vs. Regular Gutter Cleaning",
    eyebrow: "Guards vs. cleaning",
    lead: "Paying for cleanings every season or installing micro-mesh once: here is how the costs and the work compare, and when each one makes more sense.",
    body,
    faqs,
    crumb: "Gutter Guards vs. Cleaning",
    related: [
      ["/gutter-guards-cost", "Gutter guard cost", "What drives the price of professionally installed micro-mesh."],
      ["/gutter-cleaning", "Gutter cleaning service", "Hand cleaning, downspout flush and inspection."],
      ["/types-of-gutter-guards", "Types of gutter guards", "Which guard types still need cleaning."],
    ],
  });
}

const TOPIC_PAGES = [
  ["gutter-guards-cost", costGuidePage],
  ["types-of-gutter-guards", typesPage],
  ["best-gutter-guards-pine-needles-nj", pineNeedlesPage],
  ["gutter-cleaning-vs-guards-cost", guardsVsCleaningPage],
];

function assertNoRedirectChains(redirectText) {
  const rules = [];
  for (const raw of redirectText.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.includes("=")) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 3) continue;
    const code = parts[parts.length - 1].replace("!", "");
    if (code !== "301") continue;
    const from = parts[0].replace(/\/+$/, "") || "/";
    const to = parts[1].replace(/\/+$/, "") || "/";
    if (from.includes("*")) continue;
    rules.push({ from, to });
  }
  const first = new Map();
  for (const rule of rules) {
    if (!first.has(rule.from)) first.set(rule.from, rule.to);
  }
  const pageExists = (urlPath) => {
    const rel = urlPath.replace(/^\//, "");
    const candidates = !rel ? ["index.html"] : urlPath.endsWith(".html") ? [rel] : [`${rel}.html`, `${rel}/index.html`];
    return candidates.some((file) => existsSync(join(OUT, file)));
  };
  for (const [from, to] of first) {
    if (to === from) throw new Error(`Redirect loop at ${from}`);
    if (first.has(to)) throw new Error(`Redirect chain ${from} -> ${to} -> ${first.get(to)}`);
    if (!pageExists(to)) throw new Error(`Redirect ${from} targets ${to}, which is not a 200 page in dist`);
  }
}

async function assertBuiltSite(builtLocs) {
  const redirectBody = await readFile(join(OUT, "_redirects"), "utf8");
  assertNoRedirectChains(redirectBody);
  const redirectSources = new Set(
    redirectBody
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && /\s301!?$/.test(line) && !line.includes("="))
      .map((line) => line.split(/\s+/)[0].replace(/\/+$/, "") || "/")
  );
  const missing = [];
  for (const loc of builtLocs) {
    const path = loc.slice(SITE.length) || "/";
    const rel = path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`;
    if (!existsSync(join(OUT, rel))) missing.push(`${loc} -> ${rel}`);
  }
  if (missing.length) throw new Error(`Sitemap URL is not a file in dist/: ${missing.slice(0, 8).join("; ")}`);
  for (const slug of DROPPED_SLUGS) {
    if (builtLocs.has(`${SITE}/service-areas/${slug}`)) throw new Error(`Removed town still in sitemap: ${slug}`);
    if (existsSync(join(OUT, "service-areas", `${slug}.html`))) throw new Error(`Removed town file still in dist/: ${slug}`);
  }
  for (const city of cities) {
    for (const service of services) {
      if (service.slug === "gutter-guards") continue;
      const loc = `${SITE}/locations/${city.slug}/${service.slug}`;
      if (builtLocs.has(loc)) throw new Error(`Thin location page still in sitemap: ${loc}`);
      if (existsSync(join(OUT, "locations", city.slug, `${service.slug}.html`))) throw new Error(`Thin location file still in dist/: ${loc}`);
    }
  }
  if (existsSync(join(OUT, "gutter-guards"))) throw new Error("dist/gutter-guards is shadowed by the /gutter-guards redirect and should not be built");
    if (existsSync(join(OUT, "content/blog"))) throw new Error("dist/content/blog JSON must not be published");
    if (existsSync(join(OUT, "site-health-report.json"))) throw new Error("dist/site-health-report.json must not be published");
  for (const abs of await listHtml(OUT)) {
    const rel = relative(OUT, abs).replaceAll("\\", "/");
    const html = await readFile(abs, "utf8");
    if (/132 Cherry Parke|Cherry Parke|streetAddress|LeafBlocker/i.test(html)) throw new Error(`Street address or forbidden brand in ${rel}`);
    if (/\blicensed\b/i.test(html)) throw new Error(`Licensed claim in ${rel}`);
    for (const match of html.matchAll(/href="(?:https:\/\/cleangutterslighting\.com)?\/?service-areas\/([a-z0-9-]+)"/gi)) {
      if (DROPPED_SLUGS.has(match[1])) throw new Error(`Link to removed town /service-areas/${match[1]} in ${rel}`);
    }
    if (/href="(?:https:\/\/cleangutterslighting\.com)?\/locations\/[a-z0-9-]+\/(?:gutter-cleaning|seamless-gutters|permanent-outdoor-lighting)/i.test(html)) {
      throw new Error(`Link to a removed location service page in ${rel}`);
    }
    if (/Northeastern Maryland/i.test(html)) throw new Error(`Northeastern Maryland is still claimed in ${rel}`);
    if (/in business since 2009/i.test(html)) throw new Error(`"in business since 2009" is still in ${rel}`);
    if (/foundingDate/i.test(html)) throw new Error(`foundingDate is still in ${rel}`);
    if (/\b(?:a|an|our|the|trained|dedicated|lighting|assigned|subcontractor|rotating|professional|gutter)\s+Alex\b/i.test(html) || /runs Alex|someone different each visit|Our Alex|better than Alex/i.test(html)) {
      throw new Error(`Ungrammatical Alex wording in ${rel}`);
    }
    const contentHtml = html.replace(/<p\b[^>]*\bform-status\b[^>]*>\s*<\/p>/gi, "");
    if (/<li\b[^>]*>\s*<\/li>/i.test(contentHtml) || /<p\b[^>]*>\s*<\/p>/i.test(contentHtml)) throw new Error(`Empty list item or paragraph in ${rel}`);
    if (/<h[1-6]\b[^>]*>\s*<\/h[1-6]>/i.test(html)) throw new Error(`Empty heading in ${rel}`);
    const staffScope = html
      .replace(/<article\b[^>]*\bclass="[^"]*\breview\b[^"]*"[\s\S]*?<\/article>/gi, "")
      .replace(/<p\b[^>]*\bclass="[^"]*\breview-text\b[^"]*"[\s\S]*?<\/p>/gi, "")
      .replace(/<blockquote\b[\s\S]*?<\/blockquote>/gi, "")
      .replace(/"reviewBody"\s*:\s*"(?:\\.|[^"\\])*"/g, "");
    if (/\b(crews?|technicians?|staff)\b|\bteam of\b|\bteam\b/i.test(staffScope)) throw new Error(`Staff wording in ${rel}`);
    if (/\bfamily business\b/i.test(html)) throw new Error(`Family business wording in ${rel}`);
    if (/\bcommercial\b/i.test(html.replace(/Commercial Township/g, ""))) throw new Error(`Commercial wording in ${rel}`);
    if (/\bshop\b/i.test(html)) throw new Error(`Shop wording in ${rel}`);
    if (/\b18 years\b/i.test(html)) throw new Error(`18 years wording in ${rel}`);
    const visibleSentences = html
      .replace(/<script[\s\S]*?<\/script>/gi, "\n")
      .replace(/<style[\s\S]*?<\/style>/gi, "\n")
      .split(/<[^>]+>/)
      .flatMap((chunk) => chunk.split(/(?<=[.!?])\s+/));
    for (const sentence of visibleSentences) {
      if (!/since 2009/i.test(sentence)) continue;
      if (/\bAlex\b/.test(sentence)) continue;
      if (/\b(CleanGutters|we|we've|company)\b/i.test(sentence)) throw new Error(`since 2009 is attached to the business in ${rel}: ${sentence.slice(0, 140)}`);
    }
    if (/\$\s?(?:0\.34|1,400|1,500|2,300|2,500|2,600|3,000|3,150|3,200|3,500|4,250|4,500|5,000|5,500|5,650|6,000|7,000|8,000|10,000|15,000|20,000|32,000|48,000|50,000)\b/.test(html)) {
      throw new Error(`Price other than $2,000–$4,000 in ${rel}`);
    }
    if (/500\+\s*(?:satisfied\s+)?homeowners|39%|120%\+\s*ROI|30% of state cases|80% of burglaries|50,000\+\s*hours|premier regional expert|10-year ROI|National average ROI/i.test(html)) {
      throw new Error(`Unsourced statistic in ${rel}`);
    }
    const metaDesc = (html.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || "";
    if (metaDesc.length > 155 && !/noindex/i.test(html)) throw new Error(`Meta description is ${metaDesc.length} characters in ${rel}`);
    const visibleForGuards = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
    if (/NJ 08002\b/.test(visibleForGuards)) throw new Error(`Visible business ZIP in ${rel}`);
    if (/<meta[^>]+http-equiv=["']Content-Security-Policy["']/i.test(html)) throw new Error(`Page-level CSP meta tag in ${rel}`);
    for (const match of html.matchAll(/href="([^"]+)"/gi)) {
      let href = match[1].split(/[?#]/)[0];
      if (/^https?:\/\//i.test(href) && !href.includes("cleangutterslighting.com")) continue;
      href = href.replace(/^https:\/\/cleangutterslighting\.com/i, "");
      if (!href.startsWith("/")) href = `/${href}`;
      href = href.replace(/\/+$/, "") || "/";
      if (redirectSources.has(href)) {
        throw new Error(`Link to a redirected URL ${href} in ${rel}`);
      }
    }
    if (/What we recommend in [^:]+:\s*See how/i.test(visibleForGuards)) throw new Error(`Empty recommendation line in ${rel}`);
    for (const rec of visibleForGuards.matchAll(/What we recommend in ([A-Za-z][^:<]{1,40}?):\s*([^<]{0,140})/gi)) {
      const town = rec[1].trim();
      const rest = rec[2];
      const townPattern = town.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\bfor ${townPattern}\\b`, "i").test(rest)) throw new Error(`Recommendation repeats the town in ${rel}`);
    }
    for (const para of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
      const anchors = [...para[1].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((a) => a[1].replace(/<[^>]+>/g, "").trim());
      if (!anchors.some((text) => /^Gutter guards in /i.test(text))) continue;
      const rest = para[1].replace(/<a\b[\s\S]*?<\/a>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (rest) throw new Error(`Link text used as a place name in ${rel}`);
    }
    if (/\bSee Gutter guards in \b|\bare Gutter guards in \b|\band Gutter guards in \b/i.test(visibleForGuards)) {
      throw new Error(`Link text used as a place name in ${rel}`);
    }
    if (/adds curb appeal and adds curb appeal|very little electricity — very little electricity|800,000\+|eliminate the need for gutter cleaning entirely|Pre-summer discounts|price quotes locked in for a full year|priced to hold|locked in|all border each other|next town north|larger town next door|Reduce Gutter Cleaning|need less cleaning|reduce ongoing maintenance|People search this work|4 to 6 years|50,000\+ gallons|99% water flow|20-30%|600\+ hours/i.test(visibleForGuards)) {
      throw new Error(`Removed claim still visible in ${rel}`);
    }
    if (/, See our/.test(visibleForGuards)) throw new Error(`Capitalized mid-sentence See in ${rel}`);
    if (/sits between Mount Laurel and Moorestown|The estimate lists those corners|He checks gutter condition, pitch, hangers, seams, fascia, and downspouts, and he notes the trees|You then hear whether cleaning, repair, replacement|Soft wood is repaired, or the guard is fitted to sound aluminum another way|The school is in Pike Creek|5-10x more rainfall|Schuylkill is the northern edge|Deerfield Township are the other Cumberland neighbors/i.test(visibleForGuards)) {
      throw new Error(`Removed sentence still visible in ${rel}`);
    }
    const claimScope = visibleForGuards
      .replace(/<blockquote\b[\s\S]*?<\/blockquote>/gi, " ")
      .replace(/<p\b[^>]*\bclass="[^"]*\breview-text\b[^"]*"[\s\S]*?<\/p>/gi, " ")
      .replace(/<article\b[^>]*\bclass="[^"]*\breview\b[^"]*"[\s\S]*?<\/article>/gi, " ");
    if (/payback|pay for themselves|pay for itself|break even|lifetime clog-free|emergency room|5-star/i.test(claimScope)) {
      throw new Error(`Removed claim still visible in ${rel}`);
    }
    if (rel !== "north-wales-pa-gutter-guards.html" && /\bdiscount|\bpromotion|10%\s*off|\$250\b/i.test(claimScope)) {
      throw new Error(`Removed claim still visible in ${rel}`);
    }
    if (/No gutter guard is maintenance-free/i.test(html)) throw new Error(`Maintenance-free contradiction in ${rel}`);
    if (/occasional rinse|occasional rinsing|Lower, Not Zero|eliminates every form of maintenance/i.test(html)) {
      throw new Error(`Maintenance contradiction in ${rel}`);
    }
    if (/mosquito breeding|breeding mold, mosquitoes|mosquitoes breed/i.test(html)) throw new Error(`Mosquito-breeding claim in ${rel}`);
    if (/Gutterglove offers a Gutterglove|a Gutterglove 40-year/i.test(html)) throw new Error(`Doubled Gutterglove warranty wording in ${rel}`);
    if (/\d+,\d{3}\+? .*injur/i.test(html)) throw new Error(`Unsourced injury statistic in ${rel}`);
    if (/\bROI\b/.test(html)) throw new Error(`ROI claim in ${rel}`);
    if (/\b([A-Z][a-z]+(?: [A-Z][a-z]+)*),? (?:NJ|PA|DE)\. See \1\b/.test(visibleForGuards) || /\b([A-Z][a-z]+(?: [A-Z][a-z]+)*)\. See \1\b/.test(visibleForGuards)) {
      throw new Error(`Repeated town name in ${rel}`);
    }
    if (/(?:lifespan|equates to|approximately)\s[^.]{0,40}\d+\s+years|\d+\s+years of (?:\d+-hour|nightly|8-hour)|100,000\+?\s*hours[^.]{0,50}\d+\s+years/i.test(html)) throw new Error(`LED lifespan in years in ${rel}`);
    if (/Oelo[\s\S]{0,160}(?:7|5)[-\s]years?|(?:7|5)[-\s]years?[\s\S]{0,160}Oelo/i.test(html)) throw new Error(`Oelo warranty length in ${rel}`);
    for (const para of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
      for (const sentence of para[1].split(/(?<=[.?!])\s+/)) {
        if (!/Next town over\?|(?:^|>)\s*Next door are |are the townships next door|borough next door is/i.test(sentence)) continue;
        const slugs = [...sentence.matchAll(/\/service-areas\/(?!county\/)([a-z0-9-]+)/g)].map((m) => m[1]);
        if (!slugs.length) continue;
        const allowed = NEXT_DOOR_OK[rel];
        if (!allowed) throw new Error(`Unlisted next-town sentence in ${rel}`);
        for (const slug of slugs) {
          const state = slug.slice(-2);
          const pageState = rel.includes("-pa.") ? "pa" : rel.includes("-de.") ? "de" : "nj";
          if (state !== pageState) throw new Error(`Cross-state next town ${slug} in ${rel}`);
          if (!allowed.includes(slug)) throw new Error(`Next town ${slug} is not a neighbor in ${rel}`);
        }
      }
    }
    const duplicateScope = html
      .replace(/<script[\s\S]*?<\/script>/gi, "\n")
      .replace(/<style[\s\S]*?<\/style>/gi, "\n")
      .replace(/<form\b[\s\S]*?<\/form>/gi, "\n")
      .replace(/<[^>]*\bthank-you-message\b[^>]*>[\s\S]*?<\/(?:div|p)>/gi, "\n")
      .replace(/<p\b[^>]*>[\s\S]*?What we recommend in[\s\S]*?<\/p>/gi, "\n");
    const seenSentences = new Map();
    for (const sentence of duplicateScope.split(/<[^>]+>/).flatMap((chunk) => chunk.split(/(?<=[.!?])\s+/))) {
      const key = sentence.replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/g, "");
      if (key.length < 40) continue;
      seenSentences.set(key, (seenSentences.get(key) || 0) + 1);
    }
    for (const [sentence, count] of seenSentences) {
      if (count > 1) throw new Error(`Duplicate sentence in ${rel}: ${sentence.slice(0, 120)}`);
    }
    if (/<div class="town-links">\s*<\/div>/i.test(html)) throw new Error(`Empty town-links block in ${rel}`);
    const localRefs = [];
    for (const match of html.matchAll(/\b(?:src|poster)=["']([^"']+)["']/gi)) localRefs.push(match[1]);
    for (const match of html.matchAll(/\bsrcset=["']([^"']+)["']/gi)) {
      for (const part of match[1].split(",")) localRefs.push(part.trim().split(/\s+/)[0]);
    }
    for (const match of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) localRefs.push(match[1]);
    for (const ref of localRefs) {
      if (!ref || /^(https?:|data:|mailto:|tel:|#|\/\/)/i.test(ref)) continue;
      const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
      if (!clean || clean.endsWith("/")) continue;
      const file = clean.startsWith("/") ? join(OUT, clean.slice(1)) : join(dirname(abs), clean);
      if (!existsSync(file)) throw new Error(`Missing local image ${ref} referenced by ${rel}`);
    }
    const footerBlock = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
    if (!footerBlock || !footerBlock[0].includes(NJ_HIC_REG)) throw new Error(`Footer missing NJ HIC number on ${rel}`);
    const citySlug = (rel.match(/^service-areas\/([^/]+)\.html$/) || [])[1];
    const needsBadge = rel === "index.html" || rel === "gutters.html" || cities.some((c) => c.slug === citySlug);
    if (needsBadge && !html.includes(NJ_HIC_BADGE)) throw new Error(`Trust badge missing on ${rel}`);
    for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      const data = JSON.parse(block[1]);
      const walk = (node) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        if (node.streetAddress) throw new Error(`streetAddress in JSON-LD of ${rel}`);
        if (node.foundingDate) throw new Error(`foundingDate in JSON-LD of ${rel}`);
        if (typeof node.telephone === "string" && node.telephone !== "+1-856-874-6640") throw new Error(`Schema telephone is ${node.telephone} in ${rel}`);
        if (node.aggregateRating && !showsPublishedRating(html)) throw new Error(`aggregateRating is not visible as 4.98 from 47 reviews on ${rel}`);
        const types = [].concat(node["@type"] || []);
        if (types.includes("GeoCoordinates") || node.geo) throw new Error(`Business GeoCoordinates in ${rel}`);
        if (types.includes("FAQPage") && Array.isArray(node.mainEntity)) {
          const norm = (value) =>
            String(value || "")
              .replace(/<[^>]+>/g, " ")
              .replace(/&amp;/g, "&")
              .replace(/&#39;|&apos;/g, "'")
              .replace(/&quot;/g, '"')
              .replace(/\s+/g, " ")
              .replace(/\s+([.,;:!?])/g, "$1")
              .trim();
          const visible = norm(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
          for (const q of node.mainEntity) {
            const question = norm(q?.name);
            const answer = norm(q?.acceptedAnswer?.text);
            if (question && !visible.includes(question)) throw new Error(`FAQ schema question is not visible on ${rel}: ${question}`);
            if (answer && !visible.includes(answer)) throw new Error(`FAQ schema answer is not visible on ${rel}: ${question}`);
          }
        }
        const area = node.areaServed;
        const areas = Array.isArray(area) ? area : area ? [area] : [];
        for (const place of areas) {
          const name = typeof place?.name === "string" ? place.name : "";
          if (/maryland/i.test(name)) throw new Error(`Maryland is still in areaServed on ${rel}`);
        }
        for (const value of Object.values(node)) walk(value);
      };
      walk(data);
    }
  }
  const gutters = await readFile(join(OUT, "gutters.html"), "utf8");
  const title = (gutters.match(/<title>([^<]*)<\/title>/i) || [])[1] || "";
  const description = (gutters.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || "";
  if (/leafblaster/i.test(title) || /leafblaster/i.test(description)) throw new Error(`Gutters title or meta still names LeafBlaster: ${title}`);
  if (!/gutter guard installation/i.test(title)) throw new Error(`Gutters title does not target installation: ${title}`);
  const faq = [...gutters.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]))
    .find((block) => block["@type"] === "FAQPage");
  if (!faq) throw new Error("Gutters page has no FAQPage schema");
  const visible = gutters.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ");
  for (const q of faq.mainEntity) {
    if (!visible.includes(q.name)) throw new Error(`FAQ schema does not match visible text: ${q.name}`);
    for (const sentence of String(q.acceptedAnswer.text).split(/(?<=[.!?])\s+/)) {
      const bit = sentence.trim();
      if (bit && !visible.includes(bit)) throw new Error(`FAQ schema does not match visible text: ${q.name}`);
    }
  }
  if (!/Acorn Finance/.test(gutters) || !/types of gutter guards/i.test(gutters)) {
    throw new Error("Gutters page is missing financing or guard types");
  }
  if (!gutters.includes('href="/blog/leafblaster-pro-product-review"')) throw new Error("Gutters page does not link to the LeafBlaster Pro review");
  if (/Northeastern Maryland/i.test(await readFile(join(OUT, "gutters.html"), "utf8"))) throw new Error("Gutters page still claims Northeastern Maryland");
  console.log(`Checks passed. Kept ${KEPT_TOWNS.length} towns within ${MAX_SERVICE_MILES} miles, removed ${DROPPED_TOWNS.length} towns, sitemap ${builtLocs.size} URLs, no business geo.`);
}

async function run() {
  let previousLastmod = new Map();
  const prevSitemap = join(OUT, "sitemap.xml");
  if (existsSync(prevSitemap)) previousLastmod = readLastmods(await readFile(prevSitemap, "utf8"));
  const touchedLocs = new Set([
    ...SITEMAP_TOUCHED_PATHS.map((path) => SITE + path),
    ...extraTowns.map((city) => `${SITE}/service-areas/${city.slug}`),
  ]);

  const keptBlogJson = new Set();
  const prevBlogDir = join(OUT, "content/blog");
  if (existsSync(prevBlogDir)) {
    for (const name of await readdir(prevBlogDir)) {
      if (name.endsWith(".json")) keptBlogJson.add(name);
    }
  }

  if (existsSync(OUT)) await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  await copyStaticAssets();
  await rm(join(OUT, "content/blog"), { recursive: true, force: true });
  for (const outline of ["gutters.outline.txt", "lighting.outline.txt", "services.outline.txt"]) {
    await rm(join(OUT, outline), { force: true });
  }
  await rm(join(OUT, "site-health-report.json"), { force: true });
  await stripDroppedTownsFromHealthReport();
  // /gutter-guards already 301s to /gutters. The old directory page is not served and links to removed URLs.
  await rm(resolve(OUT, "gutter-guards"), { recursive: true, force: true });
  await rm(resolve(ROOT, "gutter-guards"), { recursive: true, force: true });
  const blogDir = join(OUT, "content/blog");
  if (existsSync(blogDir) && keptBlogJson.size) {
    for (const name of await readdir(blogDir)) {
      if (name.endsWith(".json") && !keptBlogJson.has(name)) await rm(join(blogDir, name));
    }
  }

  const ryzeArticles = await loadRyzeArticles();
  let count = 0;
  for (const a of ryzeArticles) {
    await write(`blog/${a.slug}.html`, ryzeArticlePage(a));
    count++;
  }
  await write("404.html", notFoundPage());
  const htmlRedirects = [];
  htmlRedirects.push(await writePage("locations", locationsIndex()));
  count++;
  htmlRedirects.push(await writePage("blog/gutter-guards-vs-cleaning-south-jersey", blogGutterGuardsVsCleaning()));
  count++;
  for (const county of counties) {
    htmlRedirects.push(await writePage(`service-areas/county/${county.slug}`, countyHub(county)));
    count++;
  }
  for (const city of cities) {
    await write(`service-areas/${city.slug}.html`, serviceAreaTownHub(city));
    count++;
    htmlRedirects.push(`/locations/${city.slug}/gutter-guards /service-areas/${city.slug} 301!`);
    htmlRedirects.push(`/locations/${city.slug}/gutter-guards.html /service-areas/${city.slug} 301!`);
    // /locations/{town}/{service} is the same template with the city name swapped.
    // Merge each one into the matching service page. The town hub already 301s to /service-areas/{town}.
    for (const service of services) {
      if (service.slug === "gutter-guards") continue;
      const dest = LOCATION_SERVICE_DEST[service.slug];
      htmlRedirects.push(`/locations/${city.slug}/${service.slug} ${dest} 301!`);
      htmlRedirects.push(`/locations/${city.slug}/${service.slug}.html ${dest} 301!`);
      htmlRedirects.push(`/locations/${city.slug}/${service.slug}/ ${dest} 301!`);
    }
    await rm(resolve(OUT, "locations", city.slug), { recursive: true, force: true });
    await rm(resolve(ROOT, "locations", city.slug), { recursive: true, force: true });
  }
  for (const city of [...extraTowns, ...newTowns, ...moreTowns]) {
    if (!KEPT_SLUGS.has(city.slug)) continue;
    await write(`service-areas/${city.slug}.html`, serviceAreaTownHub(city));
    count++;
  }
  for (const city of DROPPED_TOWNS) {
    const nearest = nearestKeptTown(city);
    const dest = nearest ? `/service-areas/${nearest.slug}` : "/gutters";
    htmlRedirects.push(`/service-areas/${city.slug} ${dest} 301!`);
    htmlRedirects.push(`/service-areas/${city.slug}.html ${dest} 301!`);
    await rm(resolve(OUT, `service-areas/${city.slug}.html`), { force: true });
    await rm(resolve(ROOT, `service-areas/${city.slug}.html`), { force: true });
  }
  for (const [path, build] of TOPIC_PAGES) {
    htmlRedirects.push(await writePage(path, build()));
    count++;
  }
  htmlRedirects.push("/content/blog/* /404.html 404");
  const redirectsFile = join(OUT, "_redirects");
  const redirects = (await readFile(redirectsFile, "utf8")).replace(/\s*$/, "\n");
  const have = new Set(redirects.split("\n").map((line) => line.trim()).filter(Boolean));
  const extraRedirects = htmlRedirects.filter((line) => !have.has(line.trim()));
  const redirectBody = redirects + extraRedirects.join("\n") + (extraRedirects.length ? "\n" : "");
  await writeFile(redirectsFile, redirectBody, "utf8");
  // Root _redirects is the file Netlify reads if the repo root is published. Keep it identical.
  await writeFile(join(ROOT, "_redirects"), redirectBody, "utf8");
  await write("robots.txt", robotsTxt());
  await postProcessHtmlTree(OUT);
  await rewritePublishedText(OUT);
  await mkdir(join(ROOT, "locations"), { recursive: true });
  await writeFile(join(ROOT, "locations", "index.html"), await readFile(join(OUT, "locations.html"), "utf8"));
  for (const rel of ["best-gutter-guards-pine-needles-nj.html", "gutter-cleaning-vs-guards-cost.html"]) {
    await writeFile(join(ROOT, rel), await readFile(join(OUT, rel), "utf8"));
  }
  for (const city of [...extraTowns, ...newTowns, ...moreTowns]) {
    if (!KEPT_SLUGS.has(city.slug)) continue;
    const rel = `service-areas/${city.slug}.html`;
    await writeFile(join(ROOT, rel), await readFile(join(OUT, rel), "utf8"));
  }
  const removedLocs = new Set([
    ...DROPPED_TOWNS.map((city) => `${SITE}/service-areas/${city.slug}`),
    ...cities.flatMap((city) =>
      services.filter((service) => service.slug !== "gutter-guards").map((service) => `${SITE}/locations/${city.slug}/${service.slug}`)
    ),
  ]);
  const sitemap = await sitemapXml(previousLastmod, touchedLocs);
  const builtLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  if (previousLastmod.size) {
    for (const loc of previousLastmod.keys()) {
      if (!builtLocs.has(loc) && !removedLocs.has(loc) && !RETIRED_SITEMAP_LOCS.has(loc)) throw new Error(`Sitemap dropped ${loc}`);
    }
    for (const loc of builtLocs) {
      if (!previousLastmod.has(loc) && !NEW_SITEMAP_LOCS.has(loc)) throw new Error(`Sitemap added ${loc}`);
    }
  }
  await assertBuiltSite(builtLocs);
  await write("sitemap.xml", sitemap);
  // Keep the root copy in sync so the repo never carries a stale sitemap next to dist/.
  await writeFile(join(ROOT, "sitemap.xml"), sitemap, "utf8");
  await injectBlogPostRedirect(OUT);
  console.log(`Built dist/ with ${count} generated pages plus sitemap.xml, redirects, tracking, and robots.txt.`);
}

const BLOG_POST_DENY = new Set([
  "index",
  "404",
  "blog",
  "gutters",
  "lighting",
  "gutter-services",
  "services",
  "gutter-cleaning",
  "gutter-installation",
  "gutter-repair",
  "downspout-services",
  "fascia-soffit-repair",
  "seamless-gutters",
  "same-day-gutter-service",
  "reviews",
  "faq",
  "privacy",
  "terms",
  "service-areas",
  "locations",
  "north-wales-pa-gutter-guards",
]);

async function collectPublishedPosts(dir, map = new Map(), prefix = "") {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectPublishedPosts(abs, map, rel);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const html = await readFile(abs, "utf8");
    const head = html.split(/<\/head>/i)[0] || "";
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(head)) continue;
    let slug = null;
    let url = null;
    if (rel.startsWith("blog/") && rel.endsWith(".html") && !rel.slice("blog/".length, -".html".length).includes("/")) {
      slug = rel.slice("blog/".length, -".html".length);
      url = `/blog/${slug}`;
    } else if (rel.startsWith("blog/") && rel.endsWith("/index.html")) {
      slug = rel.slice("blog/".length, -"/index.html".length);
      if (!slug.includes("/")) url = `/blog/${slug}`;
      else slug = null;
    } else if (!rel.includes("/") && rel.endsWith(".html")) {
      slug = rel.slice(0, -".html".length);
      if (!BLOG_POST_DENY.has(slug)) url = `/${slug}`;
    }
    if (!slug || !url) continue;
    if (!map.has(slug) || url.startsWith("/blog/")) map.set(slug, url);
  }
  return map;
}

async function injectBlogPostRedirect(outDir) {
  const blogFile = join(outDir, "blog.html");
  if (!existsSync(blogFile)) return;
  const posts = Object.fromEntries(await collectPublishedPosts(outDir));
  const script = `<script>
(function () {
  var raw = new URLSearchParams(window.location.search).get("post");
  if (raw == null) return;
  var slug = raw.trim().toLowerCase().replace(/^\\/+|\\/+$/g, "").replace(/\\.html$/i, "");
  var posts = ${JSON.stringify(posts)};
  window.location.replace(posts[slug] || "/blog");
})();
</script>`;
  const stamp = (file) =>
    readFile(file, "utf8").then((html) => {
      html = html.replace(/<script>\s*\(function \(\) \{\s*var raw = new URLSearchParams\(window\.location\.search\)\.get\("post"\);[\s\S]*?<\/script>/, "");
      if (!html.includes("</head>")) throw new Error(`${file} has no </head>`);
      return writeFile(file, html.replace("</head>", `${script}</head>`), "utf8");
    });
  await stamp(blogFile);
  await stamp(join(ROOT, "blog.html"));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
