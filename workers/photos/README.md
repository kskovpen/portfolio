# Photos Worker

A small Cloudflare Worker in front of `photos.kirillskovpen.com`, the R2 bucket that holds the site's photos.
It serves the photos as before, sends the bare address to the website, and shows a short
"not found" page (in the style of the site) instead of Cloudflare's default R2 page.

It is not part of the Hugo site and is not deployed by Cloudflare Pages; deploy it once by hand,
and again only if `worker.js` changes.

## Deploy

From this folder, logged in to the Cloudflare account that owns kirillskovpen.com:

    npx wrangler login      # once, opens the browser
    npx wrangler deploy

## Check

    curl -sI https://photos.kirillskovpen.com/                 # 301 to the website
    curl -sI https://photos.kirillskovpen.com/missing.webp     # 404, the friendly page
    curl -sI https://photos.kirillskovpen.com/strava/20996116189-1-800.webp   # 200, image/webp

To undo: `npx wrangler delete` (the bucket keeps serving photos on its own, with the default 404 page).
