// Cloudflare Worker in front of photos.kirillskovpen.com (the R2 bucket with the site's photos).
// - serves photos straight from the bucket, with long caching (file names change when photos change)
// - the bare address (/) goes to the website
// - anything missing gets a small LHC-flavoured "not found" page instead of the R2 default one
// Deploy: see README.md in this folder.

const SITE = "https://www.kirillskovpen.com/";

const NOT_FOUND = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Not found</title><meta name="robots" content="noindex">
<style>
  :root { color-scheme: light dark; --bg: #f6f5f2; --ink: #1b1d20; --ink2: #5c6066; --hue: #2a9aa8; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111315; --ink: #eeece8; --ink2: #a3a7ad; --hue: #5cc6d0; } }
  html, body { margin: 0; height: 100%; background: var(--bg); color: var(--ink);
    font: 17px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif; }
  main { min-height: 100%; display: grid; place-content: center; padding: 24px 16px; text-align: center; }
  svg { width: 132px; height: 132px; margin: 0 auto 18px; display: block; }
  svg path { fill: none; stroke: var(--hue); stroke-width: 1.6; stroke-linecap: round; opacity: .75; }
  svg circle { fill: var(--hue); }
  h1 { margin: 0 0 6px; font-size: 2.6rem; letter-spacing: -0.03em; }
  p { margin: 0 auto 18px; max-width: 34ch; color: var(--ink2); }
  a { color: var(--hue); font-weight: 650; text-decoration: none; }
  a:hover { text-decoration: underline; }
</style></head>
<body><main>
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <path d="M100 100 q 24 6 46 -4"/><path d="M100 100 q -10 -26 -6 -54"/><path d="M100 100 q -30 8 -58 2"/>
    <path d="M100 100 q 14 24 10 52"/><path d="M100 100 q 26 -16 40 -42"/><path d="M100 100 q -22 22 -30 46"/>
    <circle cx="100" cy="100" r="4"/>
  </svg>
  <h1>404</h1>
  <p>Like a neutrino, this photo went straight through the detector without leaving a trace.</p>
  <p><a href="${SITE}">← Kirill Skovpen</a></p>
</main></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "") return Response.redirect(SITE, 301);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const key = decodeURIComponent(url.pathname.slice(1));
    const object = await env.PHOTOS.get(key, { onlyIf: request.headers, range: request.headers });
    if (object === null) {
      return new Response(request.method === "HEAD" ? null : NOT_FOUND, {
        status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
      });
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("cache-control", "public, max-age=31536000, immutable");
    headers.set("access-control-allow-origin", "*");
    if (!("body" in object)) return new Response(null, { status: 304, headers });   // not modified
    const partial = request.headers.has("range") && object.range;
    if (partial) {
      const { offset = 0, length = object.size - offset } = object.range;
      headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    }
    return new Response(request.method === "HEAD" ? null : object.body, { status: partial ? 206 : 200, headers });
  },
};
