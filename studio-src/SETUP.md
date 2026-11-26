# Sanity and GitHub setup

The frontend, content API and Sanity Studio are deployed on Vercel. Content Lake is hosted by Sanity. A separate backend service is unnecessary for the current portfolio.

## Import all current content and image assets

1. Open Sanity Manage, choose RIR PORTFOLIO (b6pvf5uh), then API → Tokens → Add API token.
2. Name it GitHub portfolio content import and give it Editor access. Copy it privately.
3. In GitHub, open Raazia-Imran/myPORTFOLIO → Settings → Secrets and variables → Actions → New repository secret.
4. Use SANITY_AUTH_TOKEN as the secret name and the token as its value. Use a repository secret.
5. Open Actions → Import Sanity starter content → Run workflow → main.
6. Wait for the green check. This uploads portrait, project and sharing assets and creates missing documents. Existing edited documents are preserved.
7. Open https://rir-portfolio.vercel.app/studio/ and sign in.

Do not paste the token into source files or public messages. The public production dataset can be read without a token. Publishing content in Studio appears through the content API after approximately 30 seconds.

## Studio sign-in and Sanity dashboard listing

Under Sanity Manage → project → API → CORS origins, add https://rir-portfolio.vercel.app and enable Allow credentials.
In Sanity's Studios & Apps view, choose Add missing studio by URL and enter https://rir-portfolio.vercel.app/studio/.

## Editing

Global settings holds biography, contact email, public Web3Forms key, social profiles and portrait assets. Home page holds its section headings. Projects page contains page headings and project cards. Gallery page contains page headings and photographs. Contact page holds page copy and enquiry topics. Photos may reference a project or stand alone.

A push to main automatically rebuilds the website and embedded Studio on Vercel. A schema change is therefore deployed through the same connection. The manual GitHub workflow imports starter content. Sanity Publish updates content without pushing code.

The static social tags and share graphic ship with the website build. Changing the stored sharing fields in Sanity currently requires updating the generated share metadata in source before a Vercel deployment.
