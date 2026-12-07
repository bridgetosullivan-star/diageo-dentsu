# Diageo x dentsu website

Static site, deployed on Cloudflare Pages from this GitHub repo.

## Structure
- `index.html`: the page
- `img/`, `team/`, `awards/`, `slides/`, `media/`: images, headshots, award logos, deck slides, hero video
- `_worker.js`: optional password gate (see below)
- `_headers`: asks search engines not to index the site

## Deploy (Cloudflare Pages)
1. Create a Pages project connected to this repo.
2. Build command: leave empty. Output directory: `/` (the repo root).
3. Settings > Environment variables > Production: add `SITE_PASSWORD` with the review password.
   If the variable is not set, the site is open to anyone with the link.

## Updating
Edit files, commit and push to `main`. Cloudflare redeploys automatically.

## Notes
- The password lives in Cloudflare, not in this repo.
- The testimonial videos and news/thought-leadership thumbnails are linked from external hosts.
