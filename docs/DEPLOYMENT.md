# Deployment

The output is the `dist/` folder: plain static files. Any static host works.

1. Set the public URL: `siteUrl` in `content/site.json`, or the `SITE_URL` environment variable. Canonical links, Open Graph URLs and the sitemap depend on it.
2. If the site is served from a sub-path (for example `https://user.github.io/portfolio/`), set `BASE_PATH=/portfolio/`.
3. `npm test` (must print "All checks passed").
4. Upload `dist/`.

## GitHub Pages
`.github/workflows/pages.yml` builds and deploys on every push to `main`.
Repository Settings > Pages > Source: **GitHub Actions**. With no variables set, the workflow builds for `https://<owner>.github.io/<repo>/`. For a custom domain, add repository variables `SITE_URL` (for example `https://example.com`) and `BASE_PATH` set to `/`.

## Netlify / Cloudflare Pages / Vercel
Build command `npm test`, publish directory `dist`, environment variable `SITE_URL`.

## Headers worth adding at the host
Each page already carries a Content-Security-Policy `<meta>` tag. Hosts that support headers should also send:
`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `frame-ancestors 'none'` (this one cannot be set from a meta tag).

## Contact form
No server code is shipped. The form posts JSON to `contact.formEndpoint`; the CSP is generated to allow only that origin. A hidden honeypot field drops bot submissions, input is validated in the browser, and the form service should validate and rate-limit on its side.

## After launch
Submit `/sitemap.xml` to Google Search Console, and test the social card with the LinkedIn Post Inspector.
