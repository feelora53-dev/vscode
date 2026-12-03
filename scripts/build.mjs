import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cities = JSON.parse(await readFile(join(root, "data/cities.json"), "utf8"));
const homeTemplate = await readFile(join(root, "templates/home.html"), "utf8");
const cityTemplate = await readFile(join(root, "templates/city.html"), "utf8");
const configuredSiteUrl = process.env.SITE_URL;
let siteUrl;

if (configuredSiteUrl) {
  const parsedSiteUrl = new URL(configuredSiteUrl);
  if (
    parsedSiteUrl.protocol !== "https:" ||
    parsedSiteUrl.username ||
    parsedSiteUrl.password ||
    parsedSiteUrl.pathname !== "/" ||
    parsedSiteUrl.search ||
    parsedSiteUrl.hash
  ) {
    throw new Error("SITE_URL must be an HTTPS origin without a path, credentials, query, or fragment.");
  }
  siteUrl = parsedSiteUrl.origin;
}

function slugify(city) {
  return city
    .normalize("NFKD")
    .replace(/[()]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .toLowerCase();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function jsonForScript(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

if (!Array.isArray(cities) || cities.length === 0 || cities.some((city) => typeof city !== "string")) {
  throw new TypeError("data/cities.json must contain a non-empty array of city names.");
}

const slugs = cities.map(slugify);
if (new Set(slugs).size !== slugs.length) {
  throw new Error("City names must produce unique page slugs.");
}

const cards = cities.map((city, index) => {
  const safeCity = escapeHtml(city);
  return `          <a class="city-card" href="/iso-9001-certification-in-${slugs[index]}/"><span class="city-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M19 10.2c0 5-7 10.3-7 10.3S5 15.2 5 10.2a7 7 0 1 1 14 0Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.2" stroke="currentColor" stroke-width="1.7"/></svg></span><span class="city-card-copy"><strong>ISO 9001 in ${safeCity}</strong><small>City-wise certification guidance</small></span><span class="city-card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>`;
}).join("\n");
const websiteSchema = jsonForScript({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ISO 9001 Certification in Punjab",
  description: "City-wise ISO 9001 certification guidance for organizations in Punjab, India."
});
const home = homeTemplate
  .replace("{{WEBSITE_SCHEMA}}", websiteSchema)
  .replace("{{CANONICAL}}", siteUrl ? `<link rel="canonical" href="${escapeHtml(siteUrl)}/">` : "")
  .replace("<!-- CITY_CARDS -->", cards);
await writeFile(join(root, "index.html"), home);

for (const [index, city] of cities.entries()) {
  const safeCity = escapeHtml(city);
  const title = `ISO 9001 Certification in ${city}, Punjab`;
  const description = `Explore ISO 9001 certification guidance in ${city}, Punjab. Learn about QMS implementation, audit preparation, certification scope, and independent certification bodies.`;
  const canonical = siteUrl
    ? `<link rel="canonical" href="${escapeHtml(siteUrl)}/iso-9001-certification-in-${slugs[index]}/">`
    : "";
  const faqSchema = jsonForScript({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Can an organization in ${city} apply for ISO 9001 certification?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Organizations can establish a QMS and arrange an audit with a certification body whose scope and credentials are appropriate for their needs."
        }
      },
      {
        "@type": "Question",
        name: "How long does ISO 9001 certification take?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "There is no single timeline. It depends on your scope, number of sites and employees, current processes, readiness, and the certification body's audit schedule."
        }
      },
      {
        "@type": "Question",
        name: "Who issues the ISO 9001 certificate?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "An independent certification body issues a certificate after a successful audit. Verify its accreditation and that the accreditation covers the relevant certification scope."
        }
      },
      {
        "@type": "Question",
        name: "Is certification guaranteed after consulting?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Consultants may help with QMS implementation, but only the independent certification body evaluates the audit evidence and makes the certification decision."
        }
      }
    ]
  });
  const serviceSchema = jsonForScript({
    "@context": "https://schema.org",
    "@type": "Service",
    name: title,
    description,
    areaServed: { "@type": "City", name: city },
    serviceType: "ISO 9001 quality management system guidance"
  });
  const page = cityTemplate
    .replaceAll("{{CITY}}", safeCity)
    .replaceAll("{{TITLE}}", escapeHtml(title))
    .replaceAll("{{DESCRIPTION}}", escapeHtml(description))
    .replace("{{CANONICAL}}", canonical)
    .replace("{{FAQ_SCHEMA}}", faqSchema)
    .replace("{{SERVICE_SCHEMA}}", serviceSchema);
  const output = join(root, `iso-9001-certification-in-${slugs[index]}`, "index.html");
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, page);
}

if (siteUrl) {
  const urls = [
    `${siteUrl}/`,
    ...slugs.map((slug) => `${siteUrl}/iso-9001-certification-in-${slug}/`)
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join("\n")}\n</urlset>\n`;
  await writeFile(join(root, "sitemap.xml"), sitemap);
}

console.log(`Built homepage and ${cities.length} city pages${siteUrl ? " with canonical URLs and sitemap.xml" : ""}.`);
