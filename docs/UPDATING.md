# Updating content

**Where things live:** the home page shows About, Journey, Expertise, Portfolio, Collaboration, Achievements and Contact. Research (`/research/`), Writing (`/blog/`) and the Free Corner (`/library/`) each have their own page, reached from the menu. The Ask me page is `/ask/`.

Edit JSON in `content/`, then run `npm test`. Nothing else needs to change.

| To change | Edit |
|---|---|
| Name, headline, intro, bio, education, stats, nav, social links, email, form, portrait, CV path | `content/site.json` |
| Experience timeline and "Beyond the timeline" list | `content/experience.json` |
| Expertise cards (established vs developing) | `content/expertise.json` |
| Featured projects and the experiments list | `content/projects.json` |
| Research topics, featured research facts | `content/research.json` |
| Blog heading, intro and empty message | `content/blog.json` |
| Blog posts | `content/posts/*.md` |
| Contribution areas / achievements | `content/contributions.json`, `content/achievements.json` |
| Case study pages | `content/case-studies/<slug>.json` |

## Publish to the blog
Posts are Markdown files in `content/posts/`. Copy `content/posts/_template.md`, rename it (lowercase, hyphens, for example `why-consensus-matters.md`), fill in the top block and write below it. Run `npm test` and push; the site rebuilds on deploy.

| Front matter | Meaning |
|---|---|
| `title`, `date` (YYYY-MM-DD), `summary` | Required |
| `type` | `article`, `free-read`, `research` or `note` (required) |
| `tags` | Optional list, for example `[blockchain, research]` |
| `url` | Optional. Link to where it was first published. With no body text the card links straight there |
| `pdf` | Optional. A file in `public/assets/papers/` (write `assets/papers/name.pdf`) or an https link. Adds a "Read the paper" button |
| `publication` | Optional publisher name |
| `draft: true` | Hides the post until you remove it |

- **Free reads:** use `type: free-read` and either write the text in the file or set `url` to the free copy.
- **Research:** use `type: research`, write the abstract or summary as the body, and set `pdf`.
- **Images** go in `public/assets/img/posts/` and are written as `![Alt text](assets/img/posts/name.png)`. Remote images are blocked by the security policy, so host them yourself.
- The newest three posts appear on the homepage, all of them on `/blog/`. Search and type filters appear once there are four or more. An RSS feed is built at `/feed.xml`.
- A bad date, unknown type or missing field fails the build with a message naming the file.

## Free Corner (tools, templates, ideas)
Files in `content/library/` (Markdown with a short header, like blog posts; copy `_template.md`). Fields: `title`, `date`, `kind` (tool, game, template, business-idea, proposal, idea, resource), `status` (idea, in-progress, ready), `summary`, optional `tags`, `url`, `repo`, `download` (a file in `public/assets/downloads/` or an https link) and `draft: true`. Tags `nigeria` and `web3` create the audience filters. The three newest appear on the home page and everything is on `/library/`. Text for the section is in `content/library.json`.

## Ask me
`/ask/` has a question form (same delivery settings as the contact form: `contact.formEndpoint` or `contact.email` in `content/site.json`) and lists published answers. Publish an answer as a blog post with `type: ask-me`. The page text and topic list are in `content/ask.json`.

## Colour themes
`"theme"` in `content/site.json` is `slate`, `splash`, `lagoon`, `cobalt`, `tangerine`, `bloom`, `emerald` or `sunrise`. Palettes live in `src/styles/60-themes.css` and `00-base.css`. `npm test` fails if any palette has text that is hard to read (WCAG AA). The favicon and share image follow the theme.

## Artwork and the catalogue slideshow
The abstract bands under the hero and between sections are currently **off** (`art.heroBand` is false and `art.bands` is 0 in `content/site.json`). Set `heroBand` to true and `bands` to a number to bring them back.
- Artwork is generated, not uploaded. `art.seed` in `content/site.json` decides the pictures and which section gaps get one; `art.bands` is how many. Same seed, same result.
- The "From the catalogue" slideshow on the home page lists every project and every published post, shuffles them in the visitor's browser (up to 8 shown) and gives each card its own generated picture. Nothing to maintain: add a project or post and it joins the pool.
- Flagship projects shown in full on the home page are the ones with `"featured": true` in `content/projects.json`.

## Share buttons
The footer share row (native share sheet where the device supports it, copy link, WhatsApp, LinkedIn, X, email) uses the page's own address, built from `siteUrl`. No third-party scripts load.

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
