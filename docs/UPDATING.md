# Updating content

Edit JSON in `content/`, then run `npm test`. Nothing else needs to change.

| To change | Edit |
|---|---|
| Name, headline, intro, bio, education, stats, nav, social links, email, form, portrait, CV path | `content/site.json` |
| Experience timeline and "Beyond the timeline" list | `content/experience.json` |
| Expertise cards (established vs developing) | `content/expertise.json` |
| Featured projects and the experiments list | `content/projects.json` |
| Research topics, featured research facts | `content/research.json` |
| Articles | `content/articles.json` |
| Contribution areas / achievements | `content/contributions.json`, `content/achievements.json` |
| Case study pages | `content/case-studies/<slug>.json` |

## Add an article
Append to `articles` in `content/articles.json`. Only add work that is publicly available:
```json
{ "title": "…", "date": "2026-03-01", "category": "Finance", "summary": "…", "readingTime": "6 min read", "publication": "Publisher name", "url": "https://…" }
```
`category` must be one of the listed `categories`. With 4 or more articles, search and category filters appear automatically.

## Fill the placeholders
- **Email, form, WhatsApp**: `contact.email`, `contact.formEndpoint`, `contact.whatsapp` in `site.json`. Form: create a free endpoint with a form service (for example Formspree or Web3Forms) that accepts JSON POST and put its URL in `formEndpoint`. With only `email`, the form opens the visitor's mail app. With neither, the form is disabled and says so.
- **LinkedIn / other profiles**: set `url` on the matching `social` entry.
- **Portrait**: put a 4:5 image (about 640×800) in `public/assets/img/portrait.jpg` and set `"portrait": "assets/img/portrait.jpg"`.
- **Thesis details**: replace the `todo` blocks in `content/case-studies/defi-ecological-impact.json` and `facts` in `content/research.json` with text taken from the thesis.
- **Hide all placeholders** for launch: set `"showPlaceholders": false`. Empty items then disappear.

## Case study block types
`p`, `heading`, `list`, `callout` (label, text), `table` (head, rows), `gallery` (items with src, alt, caption), `todo`, `experiments`.
To add a project: add it to `projects.json` (with `"caseStudy": true`) and create `content/case-studies/<slug>.json`.

## CV
`assets/Victoria-Eloho-CV.pdf` is generated at build time from the same JSON, so it stays consistent with the site. To use a hand-designed PDF instead, put it in `public/assets/` and point `cv.file` at it (and remove the generation block in `src/build.mjs`).

## Fonts and colours
Colours and font stacks are variables at the top of `src/styles/00-base.css`. The site uses system fonts for speed and privacy. To adopt a webfont, put a self-hosted `.woff2` in `public/assets/fonts/`, add an `@font-face` rule, and put its name first in `--font-display` or `--font-text`. Do not link Google Fonts: the Content-Security-Policy blocks third-party requests.

## Images
Screenshots are PNG. `node scripts/images.mjs <dir>` resizes large sources and regenerates the Open Graph and touch icons. Always give images alt text.
