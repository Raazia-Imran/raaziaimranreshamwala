#!/bin/sh
set -eu
mkdir -p public
cp -r assets projects gallery journey contact certifications index.html projects.js site.js styles.css favicon.ico public/
node scripts/experience.mjs
cd studio-src
npm ci --ignore-scripts --no-audit --no-fund
npm run build -- dist --yes
node -e 'const fs = require("node:fs"); const file = "dist/index.html"; fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/<head>/i, "<head><meta name=\"robots\" content=\"noindex\">"))'
cp -r dist ../public/studio
test -s ../public/studio/index.html
cd ..
cp _redirects _headers robots.txt sitemap.xml llms.txt llm.md public/
