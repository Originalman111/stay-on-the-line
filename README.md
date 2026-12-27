# Stay on the line

An interactive story about bank-impersonation phone calls. Plain HTML, CSS and JavaScript, with a small build step.

## Put it online

Import this repo at vercel.com/new and press Deploy. `vercel.json` already holds the build settings and security headers. After that, every push to `main` goes live by itself.

## Add your domain

Add it in the Vercel project under Domains, then deploy again so the link preview and sitemap use the new address. To force an address, set the environment variable `SITE_HOST`, for example `stayontheline.org`.

## Change it

- `src/index.html`: all the words below the call
- `src/app.js`: the call itself (the `beats` list at the top), the phone drawing, the sound and the card
- `src/style.css`: the look
- The eight caller lines appear in both `index.html` and `app.js`. Change them in both.

Run `npm install && npm run build` to rebuild `public/`.
