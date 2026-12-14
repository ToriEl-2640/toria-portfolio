# Victoria Eloho: personal brand and portfolio site

A static, editorial-style portfolio. No framework, no runtime dependencies, no third-party requests.
Content lives in JSON; a small Node build renders it into plain HTML.

```
npm run build     # content + components -> dist/
npm run check     # QA gate: SEO tags, links, anchors, alt text, CSP, PDF, sitemap
npm test          # build + check
npm run preview   # serve dist/ on http://localhost:8080
```
Requires Node 20+.

## Deploy
Pushes to `main` build and publish to GitHub Pages via `.github/workflows/pages.yml` (set Settings > Pages > Source to GitHub Actions). Set the repository variables `SITE_URL` and `BASE_PATH` for a custom domain. See [DEPLOYMENT](docs/DEPLOYMENT.md).

## Structure
| Path | Purpose |
|---|---|
| `content/*.json` | All copy: site, experience, expertise, projects, research, articles, achievements |
| `content/posts/*.md` | Blog posts in Markdown (articles, free reads, research) |
| `content/case-studies/*.json` | One file per case study; add a file and a page appears |
| `src/components/` | Reusable components (sections, project card, article card, case study) |
| `src/styles/` | Design tokens and CSS, concatenated in filename order |
| `src/client/main.js` | Progressive-enhancement behaviour (menu, filters, form, counters) |
| `public/` | Copied as-is: favicon, images |
| `scripts/` | `check.mjs` QA gate, `images.mjs` image tooling, `preview.mjs` server |

Docs: [EDITING YOURSELF](docs/EDITING-YOURSELF.md) · [UPDATING](docs/UPDATING.md) · [DEPLOYMENT](docs/DEPLOYMENT.md) · [QA REPORT](docs/QA-REPORT.md) · [CONTENT TO-DO](docs/CONTENT-TODO.md)
