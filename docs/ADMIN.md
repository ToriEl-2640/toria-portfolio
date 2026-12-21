# The site editor (`/admin/`)

A private, form-based editor so you can change the site without touching code.

**Address:** `https://toriel-2640.github.io/toria-portfolio/admin/`

The page is public, but it does nothing without your GitHub access token. It is not listed in search engines or the sitemap, and it is not linked from the site.

## One-time setup: create your token (about 2 minutes)
1. Sign in to GitHub as the site owner and open https://github.com/settings/personal-access-tokens/new
2. **Token name:** Site editor. **Expiration:** 90 days (put a reminder in your calendar to make a new one).
3. **Repository access:** choose **Only select repositories**, then pick `toria-portfolio`.
4. **Repository permissions:** find **Contents** and set it to **Read and write**. Leave everything else alone.
5. Click **Generate token** and copy it. GitHub shows it only once.

## Using it
1. Open the admin address and paste the token. Tick "Remember me" only on a computer that is yours alone.
2. Pick what to edit from the left: **Blog posts**, **Site, bio and contact**, **Experience**, **Projects**, and the rest.
3. Change the text, then click **Save and publish**. Your site updates in about a minute. The green banner links to a page where a green tick means it is live.

| I want to… | Where |
|---|---|
| Write a blog post, free read or research paper | Blog posts, then New post. Use "Insert an image" and "Upload a PDF" |
| Publish an answer to a reader's question | Blog posts, then New post, and set the type to "Ask me answer" |
| Drop in a tool, template, business idea or proposal | Free tools and templates, then New item (see below) |
| Change the colours of the whole site | Site, bio and contact, then Theme (Slate, Splash, Lagoon, Cobalt, Tangerine, Bloom, Emerald or Sunrise) |
| Change the Ask me page text and topics | Ask me page |
| Change my headline, intro, bio, email, LinkedIn, form address | Site, bio and contact |
| Add or reorder jobs | Experience |
| Add a project or experiment | Projects |
| Fill in thesis details | Case studies, then defi-ecological-impact |
| Add a portrait | Upload images and PDFs ("Other image"), then paste the path into "Portrait" under Site, bio and contact |

## Free tools and templates
This is your place for anything you are inspired to make. Click **New item**, then:
- **What is it?** Tool, Game, Template, Business idea, Proposal, Idea or Resource.
- **How finished is it?** "Just an idea", "In progress" or "Ready to use". Half-finished is welcome, and the label keeps it honest.
- Only the title, date and short summary are needed for a quick idea. Add details, a link, a GitHub link or a file to download whenever you like.
- Add the tag `nigeria` or `web3` and the item appears under the "For Nigerians" or "For Web3 builders" filter.
- Tick **Keep as a draft** to save something without showing it.
- Business ideas, proposals and ideas automatically carry a note that they are not financial, legal or investment advice. Don't publish anything confidential (for example investor documents).

Lists have **Add**, **Remove** and up/down arrows. Fields shown greyed out (for example a case study's address name) are fixed on purpose, because changing them would break links.

## Safety
- The token is kept only in your browser and is sent only to GitHub (`api.github.com`). The page loads no third-party code, and its security policy blocks everything else.
- The token can only change this one repository's files. It cannot touch your account, other repositories or settings.
- If you lose a device or think the token leaked, go to https://github.com/settings/personal-access-tokens and **Revoke** it. Nothing else is needed.
- The site only publishes edits made by your own account.
- Every save is a normal GitHub commit. To undo one, open the file on GitHub, click **History**, and revert.

## What it cannot do
- It does not show a live preview. Write, save, and check the site a minute later. Tick "Keep as a draft" on a post to hide it while you work.
- It cannot add whole new kinds of content or new case-study pages, or change the design. Ask for help with those.
- If two people (or you in two tabs) edit the same file, the second save is refused with a message to reload.
