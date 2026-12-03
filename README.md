# ISO 9001 Punjab city pages

A static, search-friendly website with city-specific ISO 9001 certification guidance for Punjab, India. It includes Punjab's 23 district headquarters and selected major business centres. Certification is described accurately as an independent certification body's decision; no local office, accreditation, or guaranteed outcome is claimed.

## Build

Requires Node.js 18 or newer; there are no external packages.

```sh
node scripts/build.mjs
```

This generates the root `index.html` and one `index.html` under each `iso-9001-certification-in-<city>/` directory. Add or remove display names in `data/cities.json` and rebuild to change the city coverage. The homepage city search and mobile navigation use `assets/app.js`; shared styles are in `assets/styles.css`.

## Production SEO setup

Set the real public origin before building to add per-page canonical links and generate `sitemap.xml`:

```sh
SITE_URL=https://www.example.com node scripts/build.mjs
```

Replace the example domain with the deployed HTTPS origin. Configure the web server to serve each directory's `index.html` at its matching trailing-slash URL. Add a matching `robots.txt` that points to the deployed sitemap. Before publishing, replace the generic site identity with the actual business name and add verified contact details and any genuine, supportable business claims. Do not imply that the site itself is an accredited certification body.

## Preview

Serve the repository root with any static file server. For example:

```sh
npx --yes http-server .
```