# Hardy Ahuja's portfolio

My personal site. It's a static Astro + TypeScript build with no UI framework, hosted on Cloudflare Pages.

## Commands

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm install`     | Install dependencies                                  |
| `npm run dev`     | Start the dev server at http://localhost:4321         |
| `npm run build`   | Type-check with `astro check`, then build to `dist/`  |
| `npm run preview` | Serve the built `dist/` folder locally                |
| `npm run spotify:auth` | One-time Spotify login that saves your refresh token to `.env` |

## Deploying to Cloudflare Pages

- Framework preset: **Astro**
- Build command: `npm run build`
- Build output directory: `dist`
- Optional env var: `GITHUB_TOKEN`. The build calls the GitHub API, and without a token you get 60 requests an hour. If the API is down or rate-limited, the build uses the fallback data in the code instead of failing.
- Spotify env vars for `/music` (see below). Add them under **Settings → Variables and Secrets** as type **Secret**, for both Production and Preview, then redeploy.

## Spotify on /music

`/music` shows my current top songs (`time_range=short_term`) and a 2026 Wrapped section (`time_range=long_term`). The build needs three env vars:

| Variable                | Where it comes from |
| ----------------------- | ------------------- |
| `SPOTIFY_CLIENT_ID`     | Spotify Developer Dashboard → your app → Settings |
| `SPOTIFY_CLIENT_SECRET` | Same page, under "View client secret" |
| `SPOTIFY_REFRESH_TOKEN` | Run `npm run spotify:auth` once (steps below) |

Getting the refresh token:

1. In the Spotify dashboard, open the app's Settings and add this Redirect URI exactly: `http://127.0.0.1:8888/callback`
2. Put the client ID and secret in `.env` (copy `.env.example` if you don't have one).
3. Run `npm run spotify:auth`, open the link it prints, log in and approve. It writes `SPOTIFY_REFRESH_TOKEN` into `.env`.
4. Copy all three values into Cloudflare Pages as secrets.

If any variable is missing or Spotify can't be reached, the page uses the curated lists in `src/data/music.ts` and the status line reads "Curated Rotation" instead of "Live from Spotify API". The data is fetched once per build, so the page updates on each deploy. To refresh it regularly, add a Cloudflare Pages deploy hook and call it on a schedule.

### Keeping the keys private

The keys are only read by build-time code in `src/lib/spotify.ts`. The browser never runs that code, so the built HTML only contains song and artist names. No key or token is shipped to visitors, and nothing on the site talks to Spotify from the browser.

- `.env` is gitignored. Don't commit it, and don't rename the variables with a `PUBLIC_` prefix, because Astro sends `PUBLIC_` variables to the browser.
- On Cloudflare, store them as Secrets so they're encrypted and hidden in the dashboard.
- If a secret is ever exposed, rotate it in the Spotify dashboard and run `npm run spotify:auth` again.

## What pulls from GitHub at build time

- `/projects` lists my public, non-fork repos.
- Item `03` (Little Steps) on the home page takes its summary from the `littlesteps-daycare` repo description, and its tags from that repo's topics and main languages.

## Where things live

- `src/data/items.ts`: home page items 01–08, the curated `/projects` entries and my links
- `src/data/music.ts`: my Spotify profile link, favorite artists and the curated fallback songs
- `src/lib/spotify.ts`: the build-time Spotify fetches and fallback
- `src/pages/music.astro`: the `/music` page
- `public/images/painting/` and `public/images/food/`: the photo grids for items 06 and 08. Add more and rebuild, and they show up automatically. If a folder is empty, the Inspector shows a "coming soon" frame instead
- Photos are re-encoded to WebP from raw pixels before they're committed, so they carry no EXIF, GPS, camera or date info. Do the same for any new ones
- `src/lib/github.ts`: the GitHub fetches, repo name formatting and offline fallbacks
- `src/pages/index.astro`: the numbered index and the live Inspector panel
- `src/pages/projects.astro`: Featured & Archival Work, plus my public GitHub repos
- `src/styles/global.css`: all styles and the light/dark theme colours
