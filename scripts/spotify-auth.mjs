// One-time helper: log in to Spotify and save a refresh token into .env.
//
//   1. In the Spotify Developer Dashboard, open your app → Settings → Redirect URIs
//      and add exactly:  http://127.0.0.1:8888/callback
//   2. Run:  npm run spotify:auth
//   3. Open the printed link, log in, and approve. The token is written to .env.
//
// Runs only on your machine. It never prints the token or the client secret.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const ENV_PATH = new URL('../.env', import.meta.url);
const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
const SCOPE = 'user-top-read';

const envText = readFileSync(ENV_PATH, 'utf8');
const read = (key) => envText.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1]?.trim();
const clientId = read('SPOTIFY_CLIENT_ID');
const clientSecret = read('SPOTIFY_CLIENT_SECRET');
if (!clientId || !clientSecret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env first.');
  process.exit(1);
}

const state = randomBytes(16).toString('hex');
const authorize = new URL('https://accounts.spotify.com/authorize');
authorize.search = new URLSearchParams({
  client_id: clientId,
  response_type: 'code',
  redirect_uri: REDIRECT_URI,
  scope: SCOPE,
  state,
}).toString();

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', REDIRECT_URI);
  if (url.pathname !== '/callback') return res.writeHead(404).end();

  const finish = (status, message) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message);
    server.close();
  };

  if (url.searchParams.get('state') !== state) return finish(400, 'State mismatch. Run the script again.');
  const code = url.searchParams.get('code');
  if (!code) return finish(400, `Spotify returned: ${url.searchParams.get('error') ?? 'no code'}`);

  try {
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI }),
    });
    const json = await tokenRes.json();
    if (!tokenRes.ok || !json.refresh_token) throw new Error(json.error_description ?? `status ${tokenRes.status}`);

    const updated = /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(envText)
      ? envText.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, `SPOTIFY_REFRESH_TOKEN=${json.refresh_token}`)
      : `${envText.trimEnd()}\nSPOTIFY_REFRESH_TOKEN=${json.refresh_token}\n`;
    writeFileSync(ENV_PATH, updated);
    console.log('Saved SPOTIFY_REFRESH_TOKEN to .env. Run `npm run build` to pull your live Spotify data.');
    finish(200, 'Done. Your refresh token is saved in .env. You can close this tab.');
  } catch (err) {
    console.error(`Token exchange failed: ${err.message}`);
    finish(500, 'Token exchange failed. Check the terminal.');
  }
});

server.listen(8888, '127.0.0.1', () => {
  console.log('Open this link, log in to Spotify and approve access:\n');
  console.log(authorize.toString());
});
