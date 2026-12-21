# Editing your site yourself (no developer needed)

## Who can change the site

Only people with **write access to the GitHub repository** can change it. Today that is one account: `ToriEl-2640` (checked on 14 December 2026: you are the only collaborator).

- **Your site link is read-only.** `https://toriel-2640.github.io/toria-portfolio/` is a finished set of web pages. Anyone can open it. Nobody can edit anything through it, however many people you send it to.
- **The repository is public.** Anyone can read and copy the code, as with any public GitHub project. Copying it makes their own separate copy and cannot touch yours. If you want the source hidden, ask GitHub about private repositories and Pages: it can require a paid plan.

### Keep it that way
1. Turn on two-factor authentication: GitHub, then Settings, then Password and authentication.
2. Never share your GitHub password, a "personal access token", or a login code.
3. **Never share the link to your Kiro session.** That is an editing workspace, not your website. Share only the `github.io` link above.
4. Do not add anyone under Settings, then Collaborators, unless you want them to be able to change the site.
5. Check Settings, then Collaborators now and then. It should list only you.
6. Optional extra safety: Settings, then Branches, then add a rule for `main` that requires a pull request. Then even your own account cannot change the live site by accident.

## Easiest: the site editor
Open `/admin/` on your site, sign in with your token, and use the forms. Setup takes two minutes: see [ADMIN.md](ADMIN.md). The options below are alternatives.

## Other ways to edit

### A. In the browser on GitHub
1. Go to https://github.com/ToriEl-2640/toria-portfolio and sign in.
2. Open the file (see the table below), click the pencil icon, make your change.
3. Click **Commit changes**. Leave "Commit directly to the main branch" selected.
4. Wait about a minute. Open the **Actions** tab: a green tick means your change is live. Refresh the site, using Ctrl+Shift+R.

### B. VS Code in the browser (for several files at once)
On the repository page press the **.** (full stop) key. An editor opens in your browser. Edit files, open **Source Control** on the left, type a message, and commit.

### C. On your computer
Install Node 20+, clone the repo, then `npm run build` and `npm run preview` to see your changes before publishing.

## What to edit

| I want to… | Edit this file |
|---|---|
| Change my name, headline, bio, email, social links, form | `content/site.json` |
| Add or change jobs | `content/experience.json` |
| Add a project or experiment | `content/projects.json` (plus a case study file in `content/case-studies/`) |
| Fill in thesis details | `content/case-studies/defi-ecological-impact.json` |
| Publish a blog post, free read or research paper | New file in `content/posts/` (see below) |
| Change the artwork | `art.seed` in `content/site.json` |
| Add a tool, template or business idea | New file in `content/library/` (copy `_template.md`), or use the site editor |
| Switch the colour theme | `theme` in `content/site.json` (slate, splash, lagoon, cobalt, tangerine, bloom, emerald or sunrise) |
| Add a portrait | Upload to `public/assets/img/`, then set `portrait` in `content/site.json` |

### Publish a blog post
1. On GitHub open `content/posts`, click **Add file**, then **Create new file**.
2. Name it like `my-first-post.md` (lowercase, hyphens).
3. Copy everything from `_template.md` into it, fill in the top block (title, date, type, summary), and write your post under the `---` line in plain text.
4. For a research paper PDF: **Add file**, **Upload files**, into `public/assets/papers/`. Then add `pdf: assets/papers/your-file.pdf` to the top block.
5. Commit. To keep it hidden while you write, add the line `draft: true`.

The full list of post options is in `docs/UPDATING.md`.

### Reshuffle the artwork
Change the number after `"seed"` in `content/site.json` (for example `11` to `12`). The pictures and where they appear on the home page change. Set it to `"build"` to reshuffle on every publish. `"bands"` is how many pictures appear between sections.

## If something goes wrong
- **The site did not change.** Open the **Actions** tab. A red cross means your edit has a mistake. Click the run to read the message, which names the file and line. The previous version of the site **stays live** while a build is failing, so a mistake cannot take the site down.
- **Undo a change.** Open the file, click **History**, open the earlier commit, and use the three dots to **Revert**, or copy the old text back.
- **Common mistakes.** A missing comma or quote in a `.json` file. In a post: a date not written as `2026-03-31`, or a `type` that is not `article`, `free-read`, `research` or `note`.
