# hrushithaa.com 🌹

A small 3D universe made for one person. No build step: it's plain HTML, CSS and JS, with three.js loaded from a CDN.

## Make it yours
Everything she reads is in **`js/config.js`**: chapter lines, the 12 reasons, the "open when…" letters, the story, the wedding date, the finale message and the secret note.
- `weddingDate`: e.g. `"2027-02-14T10:30:00+05:30"` turns on a live countdown.
- `musicUrl`: drop your song in `assets/` (e.g. `assets/our-song.mp3`) and set the path. If you leave it empty, the site plays a soft music-box tune that it generates itself.

## Run locally
```bash
cd ~/hrushithaa && python3 -m http.server 5199
```
Then open http://localhost:5199

## Deploy to Vercel
```bash
cd ~/hrushithaa && npx vercel login
```
```bash
cd ~/hrushithaa && npx vercel --prod
```
(Framework: "Other". No build command. Output directory: `.`)

## Point hrushithaa.com at it
1. Vercel dashboard → your project → **Settings → Domains** → add `hrushithaa.com` and `www.hrushithaa.com`.
2. At your domain registrar's DNS settings:
   - `A` record, host `@`, value `76.76.21.21`
   - `CNAME` record, host `www`, value `cname.vercel-dns.com`
   (Or follow the exact values Vercel shows you, since they're authoritative.)
3. Wait a few minutes up to a few hours. Vercel issues HTTPS automatically.

## Secrets & interactions
- Move the cursor or drag a finger through the particles and they scatter.
- Tapping anywhere makes little hearts.
- Tap the tiny ♥ in the footer 5 times to reveal a hidden note.
