// Redirect public aliases to the canonical portfolio domain, preserving deep links.
export function onRequest(context) {
 const url = new URL(context.request.url);
 if (url.pathname.startsWith('/api/')) return context.next();
 if (url.hostname === 'www.raaziareshamwala.com' || url.hostname === 'raaziaimranreshamwala.pages.dev') {
  url.protocol = 'https:';
  url.hostname = 'raaziareshamwala.com';
  return Response.redirect(url.href, 301);
 }
 return context.next();
}
