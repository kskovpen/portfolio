// Runs in front of every request on Cloudflare Pages.
// While PLACEHOLDER is true, the custom domain shows only the coming-soon page and the full
// site stays visible on the *.pages.dev address. Launched in December 2026: the site is public.
const PLACEHOLDER = false;

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (url.hostname === "kirillskovpen.com") {
    url.hostname = "www.kirillskovpen.com";
    return Response.redirect(url.toString(), 301);
  }
  if (PLACEHOLDER && url.hostname === "www.kirillskovpen.com") {
    const res = await ctx.env.ASSETS.fetch(new URL("/coming-soon/", url));
    return new Response(res.body, { status: 200, headers: res.headers });
  }
  return ctx.next();
}
