# Cloudflare Pages build settings

Repository: Raazia-Imran/myPORTFOLIO
Production branch: main
Framework preset: None
Build command: sh scripts/build.sh
Build output directory: public
Root directory: leave empty
Environment variable: NODE_VERSION = 22

The functions directory supplies the /api/content endpoint for Cloudflare Pages. The Studio is included at /studio/. Vercel retains its own API handler and deployment.

After Cloudflare returns the actual production hostname, add its HTTPS origin in Sanity API → CORS origins with credentials. Update canonical and share metadata to that hostname if it is the primary URL.
