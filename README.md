# 24 Hour Emergency Dentist website

Static site hosted on Cloudflare Workers. Needs Node 22, nothing to install.

## Editing
- Treatment pages: `content/treatments.mjs`
- Fees, team, reviews, clinics, areas: `content/site.mjs`
- Page layouts, header, footer: `build.mjs`
- Homepage body: `index.html` (not between the `<!-- @head -->`, `<!-- @header -->`, `<!-- @footer -->` markers, which the build overwrites)
- Styles: `assets/site.css`

`node build.mjs` writes the finished site to `dist/`. Only `dist/` goes live.

## Preview
```
npm start
```
or `set PORT=3010 && node serve.mjs` after a build. Open http://localhost:3010.
Form submissions in preview are printed in the terminal, not emailed.

## Deploy to Cloudflare
Same setup as the Chris Stevens site: connect this repo in Cloudflare (Workers & Pages > Create > Import a repository). `wrangler.jsonc` tells Cloudflare to run `node build.mjs` and serve `dist/`. The default deploy command `npx wrangler deploy` is all it needs.

## Forms (contact and referral)
The two forms the old site had post to `/api/form`, handled by `worker.js`, which emails them through Resend (resend.com, free for up to 3,000 emails a month).

One-time setup:
1. Create a Resend account and verify the practice's email domain.
2. In Cloudflare, open the Worker > Settings > Variables and secrets and add:
   - `RESEND_API_KEY` (secret): the API key from Resend
   - `FORM_TO`: the inbox that should receive messages (comma-separate several)
   - `FORM_FROM`: a sender on the verified domain, for example `website@24hour-emergencydentist.co.uk`

Until these are set, forms show visitors a message asking them to call 020 7486 1047.

## Cookies
The only optional cookies come from the OpenStreetMap clinic maps (no analytics or ads). Map iframes use `data-src` instead of `src`, and `assets/site.js` keeps them behind a "Show map" placeholder until the visitor accepts in the cookie notice. The choice is saved in localStorage (`ed-cookie-choice`), and "Cookie settings" in the footer reopens the notice. If analytics are ever added, they must only load after Accept, and the cookie policy needs updating.

## Animations
All in `assets/site.css` (motion layer) and `assets/site.js`: page fades between pages, sections easing in on scroll, button press feedback, a pulse on the call buttons and a reading bar on treatment pages. Everything is switched off for visitors who set "reduce motion" on their device.

## Booking
"Book online" links to the existing Dentr booking page (baker-street-dental.dentr.net). Unchanged from the old site.

## URLs
Pages keep the old site's URLs (`/services/toothache/`, `/fees-finance/` etc.) so search rankings and links carry over. `sitemap.xml` and `robots.txt` are generated.

## Redirects from the old site
The old WordPress site had about 200 pages the new site doesn't (area pages, blog posts, team profiles, single reviews). `content/old-urls.txt` lists them, taken from the old sitemap. `content/redirects.mjs` decides where each goes (blog posts go to the closest treatment page, area pages to the homepage). The build writes them to `dist/_redirects`, which Cloudflare applies as permanent (301) redirects.
