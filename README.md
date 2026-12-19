# ALPORA

ALPORA is a fictional Greek outdoor store built with React, TypeScript and Vite. Its twelve products, prices and checkout are for an educational demonstration. The cart and favorites persist in the browser. The checkout uses fictional data and discards it after confirmation.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open [the local storefront](http://localhost:5173/). To run a production preview, use `npm run build` then `npm run preview`, and open [the preview](http://localhost:4173/).

## Verify

With the preview running, use `npx playwright install chromium` and `node scripts/verify.mjs`. Set `ALPORA_BROWSER=msedge` to use an installed Microsoft Edge or `ALPORA_URL` to test a different URL. Screenshots are saved under `.qa/screenshots/`.

## Share a demo link

Build the site and upload the `dist` folder via the Cloudflare dashboard’s Direct Upload flow on the free Cloudflare Pages plan. Share the generated `pages.dev` HTTPS URL. The hash-based routes work on static hosting without a router fallback. The prototype has not been publicly deployed. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Pages plan limits](https://developers.cloudflare.com/pages/platform/limits/)

See [ASSETS.md](ASSETS.md), [COMPONENTS.md](COMPONENTS.md) and [VERIFICATION.md](VERIFICATION.md).
