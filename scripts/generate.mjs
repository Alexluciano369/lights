import { mkdir, writeFile, readFile, readdir, stat, copyFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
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

const guardCopy = { ...townGuardPages, ...extraTownGuardPages };

const linkOnlyPeers = [
  { slug: "collingswood-nj", name: "Collingswood", state: "NJ", county: "Camden County" },
  { slug: "king-of-prussia-pa", name: "King of Prussia", state: "PA", county: "Montgomery County" },
];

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
    if (SKIP_TOP.has(entry.name)) continue;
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
    html = html.replaceAll("G-XXXXXXXXXX", "G-E7NG44429T");
    html = html.replaceAll('href="/gutter-guards"', 'href="/gutters"');
    html = html.replaceAll('"url":"https://cleangutterslighting.com/gutter-guards"', '"url":"https://cleangutterslighting.com/gutters"');
    const rel = relative(OUT, abs).replaceAll("\\", "/");
    const cityMatch = rel.match(/^service-areas\/([^/]+)\.html$/);

    if (rel !== "north-wales-pa-gutter-guards.html") {
      html = addServiceAreasNavLink(html);
      html = addFooterLinks(html);
    }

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
      const title = "Gutter Service Areas | NJ, PA, DE & MD";
      const description = "Owner-installed gutter guards, cleaning, repair and permanent roofline lighting across South Jersey, Eastern PA, Delaware and Northeast Maryland.";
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
const AGG_RATING = { value: "4.98", count: "47" };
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
    description: "Gutter guard installation, LeafBlaster Pro micro-mesh gutter guards, seamless gutters, gutter cleaning, and permanent LED outdoor lighting across South Jersey, Eastern PA, and Delaware.",
    keywords: "gutter guards, gutter guard installation, gutter guards near me, LeafBlaster Pro micro-mesh gutter guards, permanent outdoor lighting, seamless gutters, gutter cleaning",
    url: SITE,
    telephone: PHONE_INTL,
    email: EMAIL,
    priceRange: "$",
    foundingDate: FOUNDING_DATE,
    image: SITE + "/logo.png",
    logo: SITE + "/logo.png",
    address: {
      "@type": "PostalAddress",
      addressLocality: BIZ_ADDR.city,
      addressRegion: BIZ_ADDR.region,
      postalCode: BIZ_ADDR.postal,
      addressCountry: BIZ_ADDR.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: city ? city.lat : BIZ_GEO.lat, longitude: city ? city.lng : BIZ_GEO.lng },
    openingHoursSpecification,
    aggregateRating: { "@type": "AggregateRating", ratingValue: AGG_RATING.value, reviewCount: AGG_RATING.count },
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
        url: s.slug === "gutter-guards" ? `${SITE}/service-areas/${city.slug}` : `${SITE}/locations/${city.slug}/${s.slug}`,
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
      foundingDate: FOUNDING_DATE,
      priceRange: "$",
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
<meta http-equiv="Content-Security-Policy" content="${CSP}">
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
<link rel="preload" as="image" href="/inner-hero-bg.webp">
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
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Toggle navigation">Menu</button>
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
      (t) => `<article class="review"><div class="stars" aria-label="${t.rating} out of 5">${"\u2605".repeat(t.rating)}</div><p>"${esc(t.body)}"</p><p class="who"><strong>${esc(t.name)}</strong> &middot; ${esc(t.city)}</p></article>`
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
<h4>${esc(BIZ_NAME)}</h4>
<p>Certified GutterGlove &amp; LeafBlaster Pro installer since 2009. Permanent Oelo LED roofline lighting. Serving South Jersey, Eastern Pennsylvania, and Delaware.</p>
<p style="margin-top:0.75rem"><a href="tel:${PHONE_TEL}" style="color:#ffd700;font-weight:800">${PHONE}</a></p>
<p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
</div>
<div>
<h4>Services</h4>
<ul style="list-style:none;display:grid;gap:0.4rem">
${services.map((s) => `<li><a href="/${s.slug === "permanent-outdoor-lighting" ? "lighting" : s.slug === "gutter-guards" ? "gutters" : s.slug}">${esc(s.shortName)}</a></li>`).join("")}
</ul>
</div>
<div>
<h4>Top Service Areas</h4>
<ul style="list-style:none;display:grid;gap:0.4rem">
${cities.slice(0, 8).map((c) => `<li><a href="/service-areas/${c.slug}">${esc(c.name)}, ${esc(c.state)}</a></li>`).join("")}
<li><a href="/service-areas">View all</a></li>
</ul>
</div>
<div>
<h4>Company</h4>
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
<span>&copy; 2009&ndash;${new Date().getFullYear()} ${esc(BIZ_NAME)}. All rights reserved.</span>
<span>Cherry Hill, NJ 08002 &middot; NJ HIC + PA HIC insured</span>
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
<p style="max-width:75ch;margin-top:1.25rem;color:var(--brand-navy)"><strong>Recommended for ${esc(city.name)}:</strong> ${esc(interp(p.solution, ctx))} <a href="/gutters" style="color:var(--brand-navy);font-weight:600;text-decoration:underline">LeafBlaster Pro Gutter Guard Installation in ${esc(city.name)} &rarr;</a></p>
</div></section>`;
}

function localCityFaqs(city, service) {
  const p = ECO_PROFILES[city.region] || ECO_PROFILES.wooded;
  const stateCode = city.state;
  const countyName = city.county || `the ${city.name} area`;
  return [
    {
      q: `Why do standard gutter screens fail against ${city.name}'s tree canopy?`,
      a: `${p.challenge} In ${city.name}, ${stateCode}, that is exactly why we install LeafBlaster Pro 316 stainless micro-mesh instead of a slotted screen or foam insert.`,
    },
    {
      q: `How do freeze-thaw cycles and winter weather in ${countyName} affect micro-mesh guards?`,
      a: `${countyName} sees repeated freeze-thaw cycles from December through March. Rigid 316 stainless micro-mesh, mounted on a powder-coated aluminum sub-frame, does not warp, sag, or crack under ice load — the reason we install LeafBlaster Pro exclusively on ${city.name} homes rather than pop-in plastic or foam inserts.`,
    },
    {
      q: `Do you provide same-day estimates and installation in ${city.name}, ${stateCode}?`,
      a: `Yes. Free written estimates in ${city.name}, ${stateCode} are typically delivered the same day you call, and gutter cleaning can often be scheduled the same day before noon. ${service ? `${service.shortName} installs` : "Gutter guard, seamless gutter, and permanent lighting installs"} in ${city.name} are usually booked within 3–7 business days. Call ${PHONE} to lock in a slot.`,
    },
  ];
}

function cityHub(city) {
  const canonical = `${SITE}/locations/${city.slug}`;
  const title = `Gutter Guards & Permanent Lighting in ${city.name}, ${city.state} | ${BIZ_NAME}`.slice(0, 60);
  const description = `Certified LeafBlaster Pro gutter guards, seamless gutters, cleaning, and permanent LED lighting in ${city.name}, ${city.state}. Free estimate — call ${PHONE}.`;
  const ogImage = `${SITE}/${city.hero}`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/service-areas", item: `${SITE}/service-areas` },
    { name: `${city.name}, ${city.state}`, href: canonical, item: canonical },
  ];
  const regionNote = REGION_NOTES[city.region] || REGION_NOTES.wooded;
  const nearby = (city.nearbyTowns || []).slice(0, 4);
  const nearbyText = nearby.length ? nearby.join(", ") : "";
  const faqs = [
    ...localCityFaqs(city, null),
    {
      q: `What services does ${BIZ_NAME} offer in ${city.name}, ${city.state}?`,
      a: `We install LeafBlaster Pro micro-mesh gutter guards, seamless 5\" and 6\" aluminum gutters, permanent Oelo-style LED roofline lighting, and provide professional gutter cleaning and inspection throughout ${city.name}${city.county ? ` and the broader ${city.county} area` : ""}.`,
    },
    {
      q: `Which ${city.name} neighborhoods do you serve?`,
      a: `We cover every ${city.name} neighborhood including ${city.neighborhoods.join(", ")} and the ${city.zips.join(", ")} zip codes${nearbyText ? `, and route the same crews through nearby ${nearbyText}` : ""}.`,
    },
    {
      q: `Are you insured to work in ${city.stateFull}?`,
      a: `Yes. We carry full general liability, workers' comp, and required ${city.stateFull} home-improvement contractor registration. Certificates available on request.`,
    },
  ];
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(city, canonical)),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(faqs, { cityName: city.name, state: city.state })),
  ];

  const reviews = reviewsFor(city.slug, null);

  const html =
    head({ title, description, canonical, ogImage, jsonLdBlocks, geo: city }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero"><div class="container">
<div>
<p class="eyebrow">Serving ${esc(city.name)}, ${esc(city.state)} since 2009</p>
<h1>Gutter Guards, Seamless Gutters &amp; Permanent Lighting in ${esc(city.name)}, ${esc(city.state)}</h1>
<p class="lead">${esc(city.climate)} We install the systems that stop the problem — <a href="/gutters" style="color:inherit;text-decoration:underline">LeafBlaster Pro micro-mesh gutter guards</a>, oversized seamless gutters, permanent LED roofline lighting, and hand-cleaning done right.</p>
<div class="badges">
<span class="badge">Certified LeafBlaster Pro Installer</span>
<span class="badge">Lifetime Workmanship Warranty</span>
<span class="badge">${AGG_RATING.value} from ${AGG_RATING.count} Google reviews</span>
</div>
<div class="cta-row">
<a href="#quote" class="btn btn-primary">Get free estimate</a>
<a href="tel:${PHONE_TEL}" class="btn btn-outline">Call ${PHONE}</a>
</div>
</div>
<div id="quote">${quoteForm({ city, service: null, heading: `Free estimate in ${city.name}`, sub: `Firm written quote. No pressure.` })}</div>
</div></section>` +
    `<section class="trust-strip"><div class="container row"><span><strong>${esc(city.county || "")}</strong>${city.county ? " &middot; " : ""}<strong>Zip codes served:</strong> ${city.zips.map((z) => esc(z)).join(", ")}</span><span><strong>Neighborhoods:</strong> ${city.neighborhoods.slice(0, 4).map((n) => esc(n)).join(", ")}</span>${nearbyText ? `<span><strong>Also near:</strong> ${esc(nearbyText)}</span>` : ""}</div></section>` +
    `<main id="main">
${ecoContext(city)}
${nearbyText ? `<section class="section"><div class="container"><p style="max-width:75ch">The same ${esc(city.name)} crew also services nearby <strong>${esc(nearbyText)}</strong>, so scheduling routes stay tight and quotes stay consistent across ${esc(city.county || city.stateFull)}.</p></div></section>` : ""}

<section class="section section-alt"><div class="container">
<p class="eyebrow">Every service in ${esc(city.name)}</p>
<h2>Choose your project</h2>
<div class="service-grid">
${services
  .map(
    (s) => `<article class="service-card"><h3>${esc(s.shortName)} in ${esc(city.name)}, ${esc(city.state)}</h3><p>${esc(s.tagline)}</p><a class="link" href="${s.slug === "gutter-guards" ? `/service-areas/${city.slug}` : `/locations/${city.slug}/${s.slug}`}">${esc(s.slug === "gutter-guards" ? `Gutter guards in ${city.name}` : `${s.shortName} in ${city.name}`)} &rarr;</a></article>`
  )
  .join("")}
</div>
</div></section>

<section class="section section-alt"><div class="container">
<p class="eyebrow">${esc(city.name)} homeowners &middot; ${AGG_RATING.value} average</p>
<h2>What ${esc(city.name)} neighbors say</h2>
${reviewGrid(reviews)}
</div></section>

<section class="section"><div class="container">
<p class="eyebrow">${esc(city.name)}, ${esc(city.state)} coverage</p>
<h2>Neighborhoods &amp; zip codes we serve in ${esc(city.name)}</h2>
<p style="max-width:70ch;margin-bottom:1rem">We route crews to ${esc(city.name)} multiple times per week. If your street isn't listed, call ${PHONE} — we still serve it.</p>
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Neighborhoods:</p>
<div class="chip-list" style="margin-bottom:1rem">${city.neighborhoods.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Zip codes:</p>
<div class="zip-list">${city.zips.map((z) => `<span>${esc(z)}</span>`).join("")}</div>
</div></section>

<section class="section section-alt"><div class="container">
<p class="eyebrow">${esc(city.name)} FAQ</p>
<h2>Common questions from ${esc(city.name)} homeowners</h2>
${faqBlock(faqs, { cityName: city.name, state: city.state })}
</div></section>

<section class="section"><div class="container split">
<div>
<h2>Ready for a firm quote in ${esc(city.name)}?</h2>
<p>Every estimate is free, on-site, and delivered in writing before any work is scheduled. Fifteen years of jobs in ${esc(city.name)}, ${esc(city.stateFull)} — from ${esc(city.landmarks[0])} to ${esc(city.landmarks[city.landmarks.length - 1])}.</p>
<div class="cta-row" style="margin-top:1rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="mailto:${EMAIL}" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Email us</a>
</div>
</div>
<div>${quoteForm({ city, service: null, heading: `Book a ${city.name} estimate` })}</div>
</div></section>
</main>` +
    footer();
  return html;
}

function serviceCityPage(city, service) {
  const canonical = `${SITE}/locations/${city.slug}/${service.slug}`;
  const isGuards = service.slug === "gutter-guards";
  const title = isGuards
    ? `Gutter Guards in ${city.name}, ${city.state} | CleanGutters`
    : `${service.shortName} | ${city.name}, ${city.state}`;
  const description = isGuards
    ? truncateWords(`LeafBlaster Pro micro-mesh gutter guards in ${city.name}, ${city.state}. Owner-installed with a transferable lifetime warranty. Free estimate: ${PHONE}.`)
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
<h1>${isGuards ? `Top-Rated Gutter Guards &amp; Installation in ${esc(city.name)}, ${esc(city.state)}` : `Premium ${esc(service.name)} in ${esc(city.name)}, ${esc(city.state)}`}</h1>
<p class="lead">${esc(service.heroPitch)} ${esc(city.climate)}</p>
<div class="badges">
<span class="badge">Certified installer</span>
<span class="badge">Lifetime workmanship warranty</span>
<span class="badge">${AGG_RATING.value} from ${AGG_RATING.count} Google reviews</span>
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
${nearbyText ? `<section class="section"><div class="container"><p style="max-width:75ch">The same ${esc(city.name)} crew routes through nearby <strong>${esc(nearbyText)}</strong> most weeks, so ${esc(city.county || city.stateFull)} homeowners get consistent pricing and scheduling on ${esc(service.shortName.toLowerCase())} projects.</p></div></section>` : ""}

<section class="section section-alt"><div class="container">
<p class="eyebrow">Why ${esc(city.name)} homeowners choose us</p>
<h2>${esc(service.shortName)} built for ${esc(city.stateFull)}</h2>
${benefitGrid(service.benefits)}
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
<p class="eyebrow">${esc(city.name)}, ${esc(city.state)} reviews</p>
<h2>${AGG_RATING.value}-star reviews from ${esc(city.name)} homeowners</h2>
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
    after: { src: "/gutter-after-leafblaster-pro-micro-mesh-guard-2.jpg", w: 900, h: 1200, alt: "LeafBlaster Pro stainless micro-mesh gutter guard installed on a home" },
  },
  3: {
    before: { src: "/gutter-before-open-gutter-fall-leaves-3.jpg", w: 900, h: 1200, alt: "Unprotected gutter collecting fall leaves" },
    after: { src: "/gutter-after-micro-mesh-guard-installed-home-3.jpg", w: 900, h: 1200, alt: "Micro-mesh gutter guard installed along the gutter line of a home" },
  },
};

const JOB_GRID = [
  { src: "/micro-mesh-gutter-guard-close-up-stainless-steel.jpg", w: 900, h: 1200, alt: "Close-up of stainless-steel micro-mesh gutter guard on a roofline" },
  { src: "/installer-holding-leafblaster-pro-micro-mesh-gutter-guard.jpg", w: 900, h: 1200, alt: "Installer holding a section of LeafBlaster Pro micro-mesh gutter guard" },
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

function coreServiceAreaPage({ city, copy, canonical, title, description, crumbs, jsonLdBlocks, faqs, guards, reviews, county, nearby, sameCounty }) {
  const photos = copy.photos;
  const countySentence = county
    ? `${esc(copy.routeLead)} <a href="/service-areas/county/${county.slug}">${esc(copy.countyAnchor)}</a>.`
    : esc(copy.routeLead);
  const nearbyText = nearby
    .map((name) => {
      const peer = [...cities, ...extraTowns, ...linkOnlyPeers].find((c) => c.name === name);
      return peer ? `<a href="/service-areas/${peer.slug}">${esc(name)}</a>` : esc(name);
    })
    .join(", ");
  const sameCountyLinks = sameCounty.map((c) => `<a href="/service-areas/${c.slug}">${esc(c.name)}</a>`).join(", ");
  // Town testimonials in data/testimonials.mjs are shown when the city matches.
  // TODO: real {Town} review
  const reviewHtml = reviews.length
    ? `<h2>${esc(copy.reviewTitle)}</h2>${reviewGrid(reviews)}`
    : `<h2>${AGG_RATING.value} from ${AGG_RATING.count} Google reviews</h2>${reviewGrid(testimonials.slice(0, 3))}`;
  const caption = copy.workCaption && photos.same ? `<p style="max-width:75ch">${esc(copy.workCaption)}</p>` : "";

  return (
    head({ title, description, canonical, ogImage: `${SITE}/${city.hero}`, jsonLdBlocks, geo: city }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero hero-guard"><div class="container"><div>
<p class="eyebrow">${esc(copy.eyebrow)}</p>
<h1>Gutter Guards in ${esc(city.name)}, ${esc(city.state)}</h1>
<p class="lead">${esc(copy.lead)}</p>
<div class="cta-row">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="#quote" class="btn btn-outline">Get Free Estimate</a>
</div>
<p class="hero-rating">${AGG_RATING.value} from ${AGG_RATING.count} Google reviews &middot; in business since ${FOUNDING_DATE}</p>
</div></div></section>
<main id="main">
<section class="section"><div class="container">
${copy.paragraphs.map((para) => `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(para)}</p>`).join("")}
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(copy.housing)}</p>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(copy.trees)}</p>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(city.climate)}</p>
<p style="max-width:75ch;margin-bottom:0.9rem">${esc(copy.places)}</p>
<p style="max-width:75ch">${esc(copy.installBefore)}<a href="/gutters">gutter guard installation</a>${esc(copy.installAfter)}</p>
${city.slug === "princeton-nj" ? `<p style="max-width:75ch;margin-top:0.9rem">If the gutters need work before a guard makes sense, start with <a href="/locations/princeton-nj/gutter-cleaning">gutter cleaning in Princeton</a> or <a href="/gutter-repair">gutter repair</a>. Both are quoted in writing after Alex sees the house.</p>` : ""}
</div></section>
<section class="section section-alt"><div class="container">
<h2>${esc(copy.workTitle)}</h2>
<div class="ba-grid">
<figure class="ba-card">${jobImg(photos.before)}<span class="ba-chip">Before</span></figure>
<figure class="ba-card">${jobImg(photos.after)}<span class="ba-chip ba-chip-after">After</span></figure>
</div>
${caption}
<div class="photo-grid photo-grid-two">
${photos.more.map((photo) => `<figure class="ba-card">${jobImg(photo)}</figure>`).join("")}
</div>
</div></section>
<section class="section"><div class="container">
<h2>${esc(copy.stepsTitle)}</h2>
<ol style="margin-top:1rem;padding-left:1.25rem;display:grid;gap:0.6rem;max-width:75ch">
${copy.steps.map((step) => `<li>${esc(step)}</li>`).join("")}
</ol>
<p style="max-width:75ch;margin-top:1rem">${esc(copy.warranty)}</p>
</div></section>
<section class="section section-alt"><div class="container">
<h2>${esc(copy.servicesTitle)}</h2>
<div class="service-grid">
${services.map((s) => {
  const href = s.slug === "gutter-guards" ? "/gutters" : `/locations/${city.slug}/${s.slug}`;
  return `<article class="service-card"><h3>${esc(s.shortName)}</h3><p>${esc(copy.serviceBlurbs[s.slug])}</p><a class="link" href="${href}">${esc(copy.serviceLinks[s.slug])} &rarr;</a></article>`;
}).join("")}
</div>
</div></section>
<section class="section"><div class="container">
${reviewHtml}
</div></section>
<section class="section section-alt"><div class="container">
<h2>${esc(copy.placesTitle)}</h2>
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Neighborhoods:</p>
<div class="chip-list" style="margin-bottom:1rem">${city.neighborhoods.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Zip codes:</p>
<div class="zip-list" style="margin-bottom:1.5rem">${city.zips.map((z) => `<span>${esc(z)}</span>`).join("")}</div>
<p style="max-width:75ch">${countySentence} ${esc(copy.nearbyLead)} ${nearbyText}. ${sameCounty.length ? `${esc(copy.moreLead)} ${sameCountyLinks}.` : ""} <a href="/locations">All service areas</a>.</p>
</div></section>
<section class="section"><div class="container">
<h2>${esc(copy.faqTitle)}</h2>
${faqBlock(faqs, { cityName: city.name, state: city.state })}
</div></section>
<section class="section section-alt" id="quote"><div class="container split">
<div>
<h2>${esc(copy.estimateTitle)}</h2>
<p>${esc(copy.estimate)}</p>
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
  const detail = coreTownDetail[city.slug];
  const base = guardCopy[city.slug];
  if (!base) throw new Error(`Missing town guard copy for ${city.slug}`);
  const copy = detail ? { ...base, ...detail } : base;
  const canonical = `${SITE}/service-areas/${city.slug}`;
  const title = `Gutter Guards in ${city.name}, ${city.state} | Owner-Installed`;
  const description = city.metaDescription
    ? city.metaDescription
    : city.slug === "princeton-nj"
    ? "Owner-installed micro-mesh gutter guards in Princeton, NJ. Free estimate, gutter repair and permanent roofline lighting. Call 856-874-6640."
    : `Owner-installed micro-mesh gutter guards in ${city.name}, ${city.state}. Lifetime transferable warranty. 4.98 from 47 Google reviews. Free estimate: ${PHONE}.`;
  if (description.length > 160) throw new Error(`Description over 160 for ${city.slug}: ${description.length}`);
  const county = countyForTown.get(city.slug);
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/locations", item: `${SITE}/locations` },
    ...(county ? [{ name: `${county.name}, ${county.state}`, href: `/service-areas/county/${county.slug}`, item: `${SITE}/service-areas/county/${county.slug}` }] : []),
    { name: `${city.name}, ${city.state}`, href: canonical, item: canonical },
  ];
  const isExtra = extraTowns.some((t) => t.slug === city.slug);
  const peers = isExtra ? [...cities, ...extraTowns, ...linkOnlyPeers] : cities;
  const sameCounty = peers.filter((c) => c.slug !== city.slug && c.county === city.county && c.state === city.state);
  const guards = serviceMap["gutter-guards"];
  const faqs = copy.faqs || localCityFaqs(city, guards);
  const reviews = townReviews(city);
  const pairId = pairForTown(city.slug);
  const pair = JOB_PAIRS[pairId];
  const extraIndex = extraTowns.findIndex((c) => c.slug === city.slug);
  const cityIndex = extraIndex >= 0 ? extraIndex : Math.max(0, cities.findIndex((c) => c.slug === city.slug));
  const grid = [JOB_GRID[cityIndex % JOB_GRID.length], JOB_GRID[(cityIndex + 2) % JOB_GRID.length]];
  const regionNote = REGION_NOTES[city.region] || REGION_NOTES.wooded;
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Gutter Guards in ${city.name}, ${city.state}`,
    serviceType: "Gutter Guard Installation",
    description,
    provider: { "@id": SITE + "/#business", "@type": "HomeAndConstructionBusiness", name: BIZ_NAME },
    areaServed: { "@type": "City", name: `${city.name}, ${city.state}` },
    url: canonical,
  };
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(city, canonical)),
    jsonLd(serviceLd),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(faqs, { cityName: city.name, state: city.state })),
  ];
  const nearby = (city.nearbyTowns || []).slice(0, 4);

  if (detail) {
    return coreServiceAreaPage({
      city, copy, canonical, title, description, crumbs, jsonLdBlocks, faqs, guards, reviews, county, nearby, sameCounty,
    });
  }

  return (
    head({ title, description, canonical, ogImage: `${SITE}/${city.hero}`, jsonLdBlocks, geo: city }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero hero-guard"><div class="container"><div>
<p class="eyebrow">Owner-installed micro-mesh &middot; ${esc(city.name)}, ${esc(city.state)}</p>
<h1>Gutter Guards in ${esc(city.name)}, ${esc(city.state)}</h1>
<p class="lead">${esc(copy.lead)}</p>
<div class="cta-row">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="#quote" class="btn btn-outline">Get Free Estimate</a>
</div>
<p class="hero-rating">${AGG_RATING.value} from ${AGG_RATING.count} Google reviews &middot; in business since ${FOUNDING_DATE}</p>
</div></div></section>
<main id="main">
<section class="section"><div class="container">
${copy.paragraphs.map((para) => `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(para)}</p>`).join("")}
${city.localFactsOnly ? "" : `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(regionNote)}</p>\n`}${city.climate ? `<p style="max-width:75ch;margin-bottom:0.9rem">${esc(city.climate)}</p>\n` : ""}<p style="max-width:75ch">The full <a href="/gutters">gutter guard installation</a> page covers the inspection, the mesh, and the written warranties. This page is the ${esc(city.name)} detail.</p>${city.localFactsOnly ? `\n<p style="max-width:75ch;margin-top:0.9rem">If the gutters need work before a guard makes sense, start with <a href="/gutter-cleaning">gutter cleaning</a> or <a href="/gutter-repair">gutter repair</a>. Both are quoted in writing after Alex sees the house.</p>` : ""}
${city.slug === "princeton-nj" ? `<p style="max-width:75ch;margin-top:0.9rem">If the gutters need work before a guard makes sense, start with <a href="/locations/princeton-nj/gutter-cleaning">gutter cleaning in Princeton</a> or <a href="/gutter-repair">gutter repair</a>. Both are quoted in writing after Alex sees the house.</p>` : ""}
</div></section>
<section class="section section-alt"><div class="container">
<h2>Real gutter guard work</h2>
<div class="ba-grid">
<figure class="ba-card">${jobImg(pair.before)}<span class="ba-chip">Before</span></figure>
<figure class="ba-card">${jobImg(pair.after)}<span class="ba-chip ba-chip-after">After</span></figure>
</div>
${pair.sameRoofline ? `<p style="max-width:75ch">Same roofline, before and after micro-mesh gutter guards.</p>` : ""}
<div class="photo-grid photo-grid-two">
${grid.map((photo) => `<figure class="ba-card">${jobImg(photo)}</figure>`).join("")}
</div>
</div></section>
<section class="section"><div class="container">
<h2>How a ${esc(city.name)} guard installation goes</h2>
<ol style="margin-top:1rem;padding-left:1.25rem;display:grid;gap:0.6rem;max-width:75ch">
${guards.process.map((step) => `<li>${esc(step)}</li>`).join("")}
</ol>
<p style="max-width:75ch;margin-top:1rem">CleanGutters' lifetime transferable workmanship warranty is in writing and includes the free re-fix promise. Gutterglove's 40-year limited parts warranty covers the LeafBlaster Pro micro-mesh. Alex goes through both documents before work is scheduled. The number you approve is a free written estimate after an on-site inspection.</p>
</div></section>
<section class="section section-alt"><div class="container">
<h2>Our services in ${esc(city.name)}</h2>
<div class="service-grid">
${services.map((s) => {
  const isGuards = s.slug === "gutter-guards";
  const globalHref = s.slug === "permanent-outdoor-lighting" ? "/lighting" : `/${s.slug}`;
  const href = isGuards ? "/gutters" : isExtra ? globalHref : `/locations/${city.slug}/${s.slug}`;
  const label = isGuards ? "gutter guard installation" : isExtra ? s.shortName : `${s.shortName} in ${city.name}`;
  const blurb = isGuards ? "Owner-installed LeafBlaster Pro micro-mesh on suitable existing gutters." : s.tagline;
  return `<article class="service-card"><h3>${esc(s.shortName)}</h3><p>${esc(blurb)}</p><a class="link" href="${href}">${esc(label)} &rarr;</a></article>`;
}).join("")}
</div>
</div></section>
<section class="section"><div class="container">
<h2>${reviews.length ? `What a ${esc(city.name)} customer wrote` : `${AGG_RATING.value} from ${AGG_RATING.count} Google reviews`}</h2>
${reviews.length ? reviewGrid(reviews) : `<p>${AGG_RATING.value} from ${AGG_RATING.count} Google reviews.</p>`}
</div></section>
<section class="section section-alt"><div class="container">
<h2>Where we work in ${esc(city.name)}</h2>
<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Neighborhoods:</p>
<div class="chip-list" style="margin-bottom:1rem">${city.neighborhoods.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>
${city.zips.length ? `<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Zip codes:</p>\n<div class="zip-list" style="margin-bottom:1.5rem">${city.zips.map((z) => `<span>${esc(z)}</span>`).join("")}</div>` : ""}${city.localFactsOnly && nearby.length ? `\n<p style="font-weight:700;color:var(--brand-navy);margin-bottom:0.5rem">Nearby towns:</p>\n<div class="chip-list" style="margin-bottom:1rem">${nearby.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div>` : ""}
<p style="max-width:75ch">${county ? `${esc(city.name)} is part of our <a href="/service-areas/county/${county.slug}">${esc(county.name)}, ${esc(county.state)} service area</a>.` : `${esc(city.name)} is one of the towns we serve in ${esc(city.county)}.`} ${nearby.length ? `Nearby towns on the same route: ${esc(nearby.join(", "))}.` : ""} ${sameCounty.length ? `More ${esc(city.county)} pages: ${sameCounty.map((c) => `<a href="/service-areas/${c.slug}">${esc(c.name)}</a>`).join(", ")}.` : ""} <a href="/locations">All service areas</a>.</p>
</div></section>
<section class="section"><div class="container">
<h2>Questions from ${esc(city.name)} homeowners</h2>
${faqBlock(faqs, { cityName: city.name, state: city.state })}
</div></section>
<section class="section section-alt" id="quote"><div class="container split">
<div>
<h2>Free estimate in ${esc(city.name)}, ${esc(city.state)}</h2>
<p>Every estimate is free, on site, and written down before any work is scheduled. Call ${PHONE} or send the form.</p>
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

function countyHub(county) {
  const canonical = `${SITE}/service-areas/county/${county.slug}`;
  const label = `${county.name}, ${county.state}`;
  const title = `Gutter Guards in ${label} | Owner-Installed`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Service Areas", href: "/locations", item: `${SITE}/locations` },
    { name: label, href: canonical, item: canonical },
  ];
  const towns = county.towns.map((slug) => {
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
<h2>${esc(county.name)} towns we serve</h2>
<div class="service-grid">
${towns
  .map(
    (t) => `<article class="service-card"><h3>${esc(t.name)}, ${esc(county.state)}</h3><a class="link" href="/service-areas/${t.slug}">Gutter guards in ${esc(t.name)} &rarr;</a></article>`
  )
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
  for (const city of [...cities, ...extraTowns.filter((c) => c.localFactsOnly)]) {
    if (seen.has(city.slug)) continue;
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
  const description = `Gutter guards, seamless gutters, cleaning, and permanent LED lighting across ${cities.length}+ priority cities in South Jersey, Eastern PA, and Delaware.`;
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
<p class="lead">Dedicated crews cover ${cities.length} priority cities and 60+ surrounding towns. Pick your city for local pricing, reviews, and a free written estimate.</p>
<div class="cta-row"><a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a><a href="/service-areas" class="btn btn-outline">All 60+ towns</a></div>
</div><div>${quoteForm({ city: null, service: null, heading: "Not sure which city?", sub: "Tell us your address and we'll route the closest crew." })}</div></div></section>
<main id="main"><section class="section"><div class="container">
<h2>Choose your city</h2>
${locationGroups()}
</div></section></main>` +
    footer();
  return html;
}

function gutterGuardsHub() {
  const canonical = `${SITE}/gutter-guards`;
  const title = `Gutter Guards Near Me | LeafBlaster Pro Install`;
  const description = `Top-rated gutter guard installation in South Jersey, Eastern PA & DE. LeafBlaster Pro micro-mesh gutter guards, lifetime warranty. Call ${PHONE}.`;
  const ogImage = `${SITE}/hero-friendly-gutter-protection.jpg`;
  const crumbs = [
    { name: "Home", href: "/", item: `${SITE}/` },
    { name: "Gutter Guards", href: canonical, item: canonical },
  ];
  const svc = serviceMap["gutter-guards"];
  const ctx = { cityName: "South Jersey", state: "NJ", stateFull: "New Jersey" };
  const jsonLdBlocks = [
    jsonLd(localBusinessSchema(null, canonical)),
    jsonLd(serviceSchema(svc, { name: "South Jersey", state: "NJ", stateFull: "New Jersey", slug: "cherry-hill-nj" }, canonical)),
    jsonLd(breadcrumbSchema(crumbs.map((c) => ({ name: c.name, item: c.item })))),
    jsonLd(faqSchema(svc.faqs, ctx)),
  ];
  const html =
    head({ title, description, canonical, ogImage, jsonLdBlocks }) +
    header() +
    breadcrumbs(crumbs.map((c) => ({ name: c.name, href: c.href }))) +
    `<section class="hero"><div class="container">
<div>
<p class="eyebrow">Certified LeafBlaster Pro installer &middot; since 2009</p>
<h1>Top-Rated Gutter Guard Installation in South Jersey &amp; Eastern PA</h1>
<p class="lead">Best gutter guards near me? ${esc(BIZ_NAME)} installs LeafBlaster Pro micro-mesh gutter guards, backed by CleanGutters' lifetime transferable warranty, in writing, plus Gutterglove's 40-year limited parts warranty on the LeafBlaster Pro micro-mesh. Permanent gutter guard solutions engineered for oak leaves, pine needles, and shingle grit \u2014 backed by a lifetime workmanship warranty from our family-owned crew.</p>
<div class="badges">
<span class="badge">LeafBlaster Pro certified</span>
<span class="badge">Lifetime workmanship warranty</span>
<span class="badge">${AGG_RATING.value} from ${AGG_RATING.count} Google reviews</span>
</div>
<div class="cta-row">
<a href="#quote" class="btn btn-primary">Get free gutter guard estimate</a>
<a href="tel:${PHONE_TEL}" class="btn btn-outline">Call ${PHONE}</a>
</div>
</div>
<div id="quote">${quoteForm({ city: null, service: svc, heading: "Free gutter guard estimate", sub: "LeafBlaster Pro micro-mesh gutter guards \u2014 firm written quote." })}</div>
</div></section>
<main id="main">
<section class="section"><div class="container">
<p class="eyebrow">Why LeafBlaster Pro Micro-Mesh Gutter Guards</p>
<h2>Best Gutter Guards Near Me \u2014 Built for the Northeast Roofline</h2>
${benefitGrid(svc.benefits)}
</div></section>

<section class="section section-alt"><div class="container">
<p class="eyebrow">Gutter guard installation process</p>
<h2>How our gutter guard installation works</h2>
<ol style="padding-left:1.25rem;display:grid;gap:0.6rem">${svc.process.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
</div></section>

<section class="section"><div class="container">
<p class="eyebrow">Local gutter guard coverage</p>
<h2>Permanent gutter guard solutions across NJ, PA &amp; DE</h2>
<div class="service-grid">
${cities.map((c) => `<article class="service-card"><h3>Gutter Guards in ${esc(c.name)}, ${esc(c.state)}</h3><p>${esc(c.zips.slice(0, 3).join(" \u00b7 "))}</p><a class="link" href="/service-areas/${c.slug}">Gutter guards in ${esc(c.name)} &rarr;</a></article>`).join("")}
</div>
</div></section>

<section class="section section-alt"><div class="container">
<p class="eyebrow">Gutter guard FAQ</p>
<h2>Common questions about gutter guard installation</h2>
${faqBlock(svc.faqs, ctx)}
</div></section>

<section class="section"><div class="container split">
<div>
<h2>Book your gutter guard installation</h2>
<p>Every LeafBlaster Pro micro-mesh gutter guard estimate is free, on-site, and delivered in writing before any work is scheduled. Serving South Jersey, Eastern Pennsylvania, and Delaware.</p>
<div class="cta-row" style="margin-top:1rem">
<a href="tel:${PHONE_TEL}" class="btn btn-primary">Call ${PHONE}</a>
<a href="mailto:${EMAIL}" class="btn btn-outline" style="color:var(--brand-navy);border-color:var(--brand-navy)">Email us</a>
</div>
</div>
<div>${quoteForm({ city: null, service: svc, heading: "Free gutter guard quote" })}</div>
</div></section>
</main>` +
    footer();
  return html;
}

function blogGutterGuardsVsCleaning() {
  const canonical = `${SITE}/blog/gutter-guards-vs-cleaning-south-jersey`;
  const title = `Best Gutter Guards Near Me: Why South Jersey Upgrades`;
  const description = truncateWords(`Best gutter guards near me? See why South Jersey homeowners upgrade from cleaning to LeafBlaster Pro micro-mesh guards. Call ${PHONE}.`);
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
    keywords: "best gutter guards near me, gutter guards, gutter guard installation, LeafBlaster Pro micro-mesh gutter guards, permanent gutter guard solutions",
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
    `<article class="section"><div class="container" style="max-width:820px">
<p class="eyebrow">Gutter guards &middot; Buyer's guide</p>
<h1>Best Gutter Guards Near Me: Why South Jersey Homeowners Are Upgrading</h1>
<p class="lead">Between heavy oak pollen in the spring, severe summer storms, and thick autumn leaves across Camden and Burlington counties, South Jersey homes demand serious exterior maintenance. For homeowners in Cherry Hill, Voorhees, Marlton, and surrounding areas, the choice comes down to two options: paying for recurring manual cleanings or installing permanent <a href="/gutters">micro-mesh gutter guards</a>.</p>
<p>Here is an honest breakdown of costs, ladder safety risks, and long-term home protection.</p>

<h2>The True Cost of Manual Gutter Cleaning</h2>
<p>Most single-family homes in South Jersey require at least two thorough gutter cleanings per year \u2014 late spring after seed drop and late autumn after defoliation.</p>
<ul>
<li><strong>Average Cleaning Cost:</strong> $150 to $250 per visit (depending on home height and linear footage).</li>
<li><strong>Annual Cost:</strong> $300 to $500+ every single year.</li>
<li><strong>10-Year Out-of-Pocket:</strong> $3,000 to $5,000+ \u2014 with zero equity added to your home and recurring ladder hazard risks.</li>
</ul>
<p>If heavy pine needles or maple helicopters drop between visits, an unexpected downpour can still overflow clogged gutters, leading to fascia rot, landscape erosion, and basement seepage before the next scheduled visit.</p>

<h2>Why LeafBlaster Pro Micro-Mesh Gutter Guards Win</h2>
<p>Not all <a href="/gutters">gutter guards</a> perform equally. Cheap plastic covers, slotted vinyl shields, and large-gap wire mesh often trap debris on top or let fine pine needles and roof grit slip directly into the channel.</p>

<h3>1. Zero-Maintenance Filtration</h3>
<p>Medical-grade stainless steel micro-mesh \u2014 like <strong>LeafBlaster Pro by GutterGlove</strong> \u2014 blocks everything down to roof grit, pine needles, and pests while accepting heavy rainfall loads without overflowing.</p>

<h3>2. Eliminating Ladder Hazards</h3>
<p>Over 500,000 ladder-related injuries occur annually in the U.S. Installing a permanent, heavy-duty guard system ends dangerous climbs to clear wet, rotting sludge.</p>

<h3>3. Preventing Costly Water Damage</h3>
<p>When gutters overflow in winter, water pools around foundations and freezes into destructive ice dams along the eaves. Micro-mesh guards ensure unrestricted flow directly to downspouts, preventing soffit rot and foundation cracking.</p>

<h2>The Verdict: Long-Term ROI</h2>
<p>While regular cleaning spreads costs out in recurring increments, professional micro-mesh <a href="/gutters">gutter guard installation</a> pays for itself in roughly 4 to 6 years \u2014 all while providing permanent peace of mind, a lifetime warranty, and lasting curb appeal.</p>

<h2>Protect Your Home Today</h2>
<p>Ready to retire your ladder? <strong>${esc(BIZ_NAME)}</strong> provides professional LeafBlaster Pro installation across South Jersey and Eastern PA.</p>
<p>Call <a href="tel:${PHONE_TEL}"><strong>${PHONE}</strong></a> or <a href="#quote" class="btn btn-primary" style="margin-left:0.5rem">Request a free estimate</a> today.</p>

<div id="quote" style="margin-top:2rem">${quoteForm({ city: null, service: serviceMap["gutter-guards"], heading: "Get my free gutter guard estimate", sub: "LeafBlaster Pro micro-mesh gutter guards \u2014 firm written quote." })}</div>
</div></article>` +
    footer();
  return html;
}

// Ryze publishes article JSON into content/blog via GitHub. Only slugs listed here are rendered as pages.
const RYZE_ARTICLE_SLUGS = [
  "permanent-roofline-lighting-installers-ranked-by-craftsmanship",
  "best-low-maintenance-gutter-guards-for-elderly-homeowners",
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
${/gutter-guard/i.test(a.slug) ? `<p>See our <a href="/gutters">gutter guard installation</a> page for LeafBlaster Pro micro-mesh and a free on-site estimate.</p>` : ""}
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
      .map((line) => line.trim().split(/\s+/)[0])
      .filter((from) => from && !from.startsWith("#"))
      .map((from) => from.replace(/\/+$/, "") || "/")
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
    if (CORE_TOWN_REFRESH.has(loc)) lastmod = "2026-12-07";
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
    await rm(resolve(OUT, "locations", city.slug, "gutter-guards.html"), { force: true });
    await rm(resolve(OUT, "locations", city.slug, "gutter-guards"), { recursive: true, force: true });
    for (const service of services) {
      if (service.slug === "gutter-guards") continue;
      htmlRedirects.push(await writePage(`locations/${city.slug}/${service.slug}`, serviceCityPage(city, service)));
      count++;
    }
  }
  for (const city of extraTowns) {
    if (!guardCopy[city.slug]) throw new Error(`Missing town guard copy for ${city.slug}`);
    let page = serviceAreaTownHub(city);
    if (city.localFactsOnly) {
      page = page.replace("Cherry Hill, NJ 08002 &middot; NJ HIC + PA HIC insured", "Cherry Hill, NJ 08002");
    }
    await write(`service-areas/${city.slug}.html`, page);
    count++;
  }
  const redirectsFile = join(OUT, "_redirects");
  const redirects = (await readFile(redirectsFile, "utf8")).replace(/\s*$/, "\n");
  await writeFile(redirectsFile, redirects + htmlRedirects.join("\n") + "\n", "utf8");
  await write("robots.txt", robotsTxt());
  await postProcessHtmlTree(OUT);
  for (const city of extraTowns) {
    const rel = `service-areas/${city.slug}.html`;
    await writeFile(join(ROOT, rel), await readFile(join(OUT, rel), "utf8"));
  }
  const sitemap = await sitemapXml(previousLastmod, touchedLocs);
  const builtLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  if (previousLastmod.size) {
    for (const loc of previousLastmod.keys()) {
      if (!builtLocs.has(loc)) throw new Error(`Sitemap dropped ${loc}`);
    }
    for (const loc of builtLocs) {
      if (!previousLastmod.has(loc) && !NEW_SITEMAP_LOCS.has(loc)) throw new Error(`Sitemap added ${loc}`);
    }
  }
  await write("sitemap.xml", sitemap);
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
