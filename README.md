# Raazia Imran Reshamwala

Personal portfolio for software engineering, research, freelance websites and community work at NED University in Karachi.

The site is a dependency-free static website. Serve the directory containing index.html with any static web server. For example, run `python -m http.server 8000` in that directory and open `http://localhost:8000`.

Edit `projects.js` to maintain the project index. Project entries include a category, description, technologies and available source or live links. Layout and presentation are in `index.html` and `styles.css`, and the filters, search and accessible project dialogs are in `site.js`.

The portfolio uses a portrait supplied by Raazia, a custom illustration based on it, and illustrative project covers. Bricolage Grotesque is distributed under the SIL Open Font License in `assets/OFL.txt`.

## Customization

Edit the title, description, Open Graph and Twitter tags in index.html to customize the URL share title and tagline. They are served in the initial HTML for social crawlers. The current tagline is “Websites. Software. Research. Freelance & community work.”

Edit the CSS variables at the start of styles.css for the palette, projects.js for all project records, and the body of index.html for the introduction, biography and community text. Replace assets/social-preview.png with a 1200 × 630 image to change the share artwork. favicon.ico contains RIR artwork in six sizes. assets/rir-icon.png and assets/apple-touch-icon.png provide larger device icons.

After connecting a purchased domain in Vercel, change the canonical, og:url, og:image and twitter:image URLs in index.html to that domain. Keep image URLs absolute. Vercel deploys main automatically.

## Security and verification

- The public portfolio does not require a build-time or browser-exposed private token. The Web3Forms access key is a public form-routing identifier; never add a private Sanity token to browser JavaScript or the public dataset.
- Both hosting targets set HTTPS/security response headers; the build injects a shared restrictive content security policy into all six public HTML pages. External HTTPS media are permitted for CMS images; inline scripts and inline style markup are blocked. The separately built Studio does not inherit the public HTML policy.
- The content API accepts GET only, uses the published Sanity perspective and rejects malformed upstream responses.
- Studio installation is reproducible: use `npm ci` from `studio-src`. The lockfile pins all transitive dependencies. The narrow YAML, TOML and minimatch overrides address audited vulnerabilities in the Studio tooling and should be reassessed when the upstream dependencies are patched.
- The portfolio workflow runs regression tests and a full production dependency audit on pull requests and pushes. Dependabot proposes updates; review and test before merging them.
- For a local API regression check, run `node --test scripts/check-content-api.mjs`. For Studio, run `cd studio-src && npm ci --ignore-scripts && npm audit --omit=dev && npm run build -- dist --yes`.
- A passing audit or quality gate is point-in-time evidence, not a guarantee against all vulnerabilities. Keep hosting account MFA, CMS permissions, and third-party form-service abuse protection configured.
