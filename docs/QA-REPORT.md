# Testing and quality assurance report

Date: 12 December 2026. Method: automated build gate (`npm test`) plus manual checks in a headless Chromium browser driven by Playwright.

## What was verified

| Area | Result | How |
|---|---|---|
| Build | Pass. 8 pages built | `npm run build` |
| Link integrity | Pass. 283 links, 0 broken, 0 missing anchors | `scripts/check.mjs` resolves every internal link and `#anchor` against the built files |
| Images | Pass. 12 images, all with alt text and width/height (no layout shift) | `check.mjs` |
| SEO | Pass. Every page has a title, meta description, canonical URL, Open Graph and Twitter tags, one `h1`, `lang`. Sitemap lists all 7 indexable pages, `robots.txt` present, Person JSON-LD on home | `check.mjs` |
| CSP compliance | Pass. No inline scripts or `style=` attributes; CSS loads nothing remote | `check.mjs` |
| External links | Pass. All `target=_blank` links carry `rel="noopener noreferrer"` | `check.mjs` |
| CV PDF | Pass. Valid structure, 2 pages, xref offsets correct, content matches site data, undated role listed last | `check.mjs`, manual text extraction |
| Console | 0 errors on every page load | Playwright |
| Mobile (390 px) | No horizontal overflow. Menu opens, closes on link tap and Escape, anchors land correctly | Playwright |
| Tablet (768 px) | No horizontal overflow | Playwright |
| Desktop (1440 px) | Hero, About, Journey, Expertise, Portfolio, Research, Contact, case study pages visually reviewed | Screenshots |
| Reduced motion | Pass. No reveal classes applied, content fully visible, stats show final values, smooth scrolling off | Playwright with `prefers-reduced-motion: reduce` |
| Keyboard | First tab stop is the skip link. Timeline and project details use native `<details>` so they work by keyboard. Visible focus ring on all controls | Playwright, CSS review |
| Research filter | Pass. "FinTech" shows 3 of 6 topics, "All" restores 6 | Playwright |
| Timeline | "Expand all" opens all 4 entries | Playwright |
| Contact form | See below | Playwright with a mocked endpoint |

### Contact form
Tested with a temporary mock endpoint and email (configuration reverted afterwards).
- Empty submit: 4 field errors, focus moves to the first invalid field, `aria-invalid` set.
- Invalid email: specific message shown.
- Server failure (HTTP 500): clear error message with email fallback, button re-enabled, entered text kept.
- Success (HTTP 200): confirmation shown, form cleared, payload contains only name, email, organisation, reason and message.
- Unconfigured (current state): form is disabled and explains why. No silent failure.
- Not tested: real delivery through a live form service, the `mailto:` fallback opening a mail client, and the honeypot path.

### Contrast (WCAG 2.x)
All text pairs pass AA (4.5:1). Lowest: muted text on ivory 5.63:1, bronze labels on ivory 5.52:1, gold on midnight 5.93:1. Body text on ivory is 13.29:1.

## Not verified, and known limitations
- **Fonts.** The browser used for testing had no serif fonts installed, so I saw the display font fall back to sans-serif. On macOS and Windows the stack resolves to Iowan Old Style, Palatino or Georgia. Please look at the site on your own device. A self-hosted webfont is the upgrade path (see UPDATING.md).
- **Real browsers and devices.** Only Chromium was tested. Safari, Firefox and a physical phone were not.
- **Screen reader.** Not tested with a screen reader. Semantics (landmarks, headings, labels, `aria-live` form status, `aria-expanded` menu) were checked in markup only.
- **Performance.** No Lighthouse run was possible. Page weight: HTML and CSS are small; the heaviest asset is the 575 KB Hex & Hollow overview image, loaded only on the case study page. Images are PNG because no image encoder was available offline, so WebP or AVIF would be a further saving.
- **Case study screenshots** are cropped to the top of each tall mobile screenshot in the gallery. Clicking opens the full image.
- **Live URLs** to the Hex & Hollow game, Archive of the Forgotten and Kiroweenscare could not be fetched from this sandbox (no outbound network). They come from your repository metadata and should be clicked once.

## Judgement calls to confirm
1. **Name.** "Victoria Eloho" is taken from the Hex & Hollow repository's copyright line and GitHub profile name. Confirm the name you want to use.
2. **Established vs developing.** My classification in `content/expertise.json`. I marked ESG research, industry analysis, data interpretation, business research, market analysis and fintech as developing, and all technology and product items as developing. Change freely.
3. **Snapshot numbers.** "6 yrs" is 2018 to 2024 at CryptoTVPlus / MA Media. "4 organisations" and "6 research areas" are counts of items on the page. "Cum Laude" is as stated. Nothing else is shown.
4. **85% sales increase.** Included as you supplied it, worded as "contributed to". A baseline and period would make it more credible.
5. **MSc wording.** "Coursework and thesis requirements completed", with no claim that the degree has been awarded.
6. **Hackathon claims.** Taken only from repository READMEs (Kiroweenscare for Kiroween Hackathon 2025; Hex & Hollow built to the theme Resurrection). No results or awards are claimed.
7. **Experiment status labels** (Working application, Prototype, Concept) are my reading of each README. Adjust if they undersell or oversell.
8. **Hex & Hollow is described as built with AI-assisted tooling (Kiro Web),** because the project documentation says so.
9. **Research topic questions** are open questions written by me as framing, labelled "questions I am interested in". Edit them to match your actual interests.
10. **Bio copy** is a draft in your voice based on the facts you supplied. The motivations and phrasing are mine and should be reviewed.
