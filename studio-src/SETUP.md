# Sanity CMS — portfolio setup and editing guide

## The one Studio to use

Use the embedded Studio on the portfolio:

- Vercel: https://rir-portfolio.vercel.app/studio/
- Cloudflare Pages: https://raaziaimranreshamwala.pages.dev/studio/

Both connect to the same Sanity project (`b6pvf5uh`) and `production` dataset. Use the Vercel URL as the primary admin bookmark. The Studio is built from `studio-src/` and deployed with the website; a code push rebuilds it. You do not need a separate hosted Studio deployment for normal editing.

## One-time GitHub import (only if starter records are missing)

The starter import is manual and idempotent. It creates only missing document IDs and uploads images only for missing records. It does not overwrite existing documents or edits.

1. In Sanity Manage, open project **RIR Portfolio** (`b6pvf5uh`) → API → Tokens.
2. Create a token with Editor access for importing documents and image assets. Copy it privately.
3. In GitHub, open **Raazia-Imran/raaziaimranreshamwala** → Settings → Secrets and variables → Actions.
4. Add a repository secret named `SANITY_AUTH_TOKEN` and paste the token as its value.
5. Open Actions → **Import missing Sanity starter content** → Run workflow → `main`.
6. Confirm the workflow completes successfully. You normally need to do this once, not after every code change.

Never put the token in source code, a commit, or a public message. The public website reads published documents from the public `production` dataset; the token is used only by the manual import workflow.

## Sign-in / CORS

In Sanity Manage → project → API → CORS origins, add each Studio origin and enable **Allow credentials**:

- `https://rir-portfolio.vercel.app`
- `https://raaziaimranreshamwala.pages.dev`

Add the final custom-domain origin when one is connected. Enter origins without a trailing slash. This permits the Studio sign-in flow from those sites.

## Editing content

| Studio section | What it controls |
| --- | --- |
| Global settings | Contact email, intro, about paragraphs, portraits, social profiles, volunteering entries, browser/share metadata |
| Home page | Hero greeting/name, button labels, selected-work heading, about/community headings |
| Projects → Projects page headings | Projects page heading and introduction |
| Projects → Project cards | Titles, categories, descriptions, covers, technologies, order, status, GitHub/live/DOI links |
| Gallery → Gallery page headings | Gallery heading and introduction |
| Gallery → Photographs | Image, accessible alt text, caption, date, category, related project |
| Contact page | Contact heading, introduction, labels and enquiry topics |

Publish changes in Studio. The site caches API responses briefly (about 30 seconds); refresh the page after publishing.

## Deployment and troubleshooting

- A push to `main` rebuilds the static website and embedded Studio on the connected hosting platforms.
- Sanity schema changes are included in the next website build; no starter import is needed for schema changes.
- Publishing content in Studio does not require a GitHub push.
- The two content endpoints, Vercel `/api/content` and Cloudflare Pages `/api/content`, query the same project and dataset.
- If Studio sign-in fails, check the CORS origins above and confirm Allow credentials is enabled.
- If website content does not appear, confirm the document is **Published** (not only a draft), then retry after the short cache interval.
- Social preview crawlers may read the static Open Graph tags from the HTML rather than JavaScript-updated metadata; for a guaranteed share-card change, update the static metadata and deploy the site.
