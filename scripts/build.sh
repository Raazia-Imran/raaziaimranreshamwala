#!/bin/sh
set -eu
mkdir -p public
cp -r assets projects gallery contact index.html projects.js site.js styles.css favicon.ico public/
node scripts/experience.mjs
cd studio-src
npm install --no-audit --no-fund
npm run build -- dist --yes
cp -r dist ../public/studio
test -s ../public/studio/index.html
cd ..
cp _redirects public/_redirects
