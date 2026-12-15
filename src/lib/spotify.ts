import {
  curatedFavoriteArtists,
  curatedTopTracks,
  curatedWrappedArtists,
  curatedWrappedTracks,
  type Artist,
  type Track,
} from '../data/music';

export interface MusicData {
  source: 'live' | 'curated';
  /** time_range=medium_term (about the last 6 months) */
  favoriteArtists: Artist[];
  /** time_range=short_term (about the last 4 weeks) */
  topTracks: Track[];
  /** time_range=long_term (about the last year) */
  wrappedTracks: Track[];
  wrappedArtists: Artist[];
}

interface SpotifyTrack {
  name: string;
  artists: { name: string }[];
  album: { name: string };
  external_urls: { spotify: string };
}
interface SpotifyArtist {
  name: string;
  genres?: string[];
  external_urls: { spotify: string };
}
interface Paging<T> {
  items: T[];
}

const CURATED: MusicData = {
  source: 'curated',
  favoriteArtists: curatedFavoriteArtists,
  topTracks: curatedTopTracks,
  wrappedTracks: curatedWrappedTracks,
  wrappedArtists: curatedWrappedArtists,
};

/** Checks .env (import.meta.env) first, then the build environment (process.env, which is what Cloudflare Pages sets). */
const env = (key: 'SPOTIFY_CLIENT_ID' | 'SPOTIFY_CLIENT_SECRET' | 'SPOTIFY_REFRESH_TOKEN') =>
  import.meta.env[key] || process.env[key] || undefined;

function credentials() {
  const clientId = env('SPOTIFY_CLIENT_ID');
  const clientSecret = env('SPOTIFY_CLIENT_SECRET');
  const refreshToken = env('SPOTIFY_REFRESH_TOKEN');
  return clientId && clientSecret && refreshToken ? { clientId, clientSecret, refreshToken } : null;
}

async function accessToken(clientId: string, clientSecret: string, refreshToken: string): Promise<string> {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`token exchange responded ${res.status}`);
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error('token exchange returned no access_token');
  return json.access_token;
}

async function api<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${path} responded ${res.status}`);
  return (await res.json()) as T;
}

const toTrack = (t: SpotifyTrack): Track => ({
  title: t.name,
  artist: t.artists.map((a) => a.name).join(', '),
  album: t.album.name,
  url: t.external_urls.spotify,
});

// Spotify sends genres in lowercase ("hip hop"), so capitalize the first letter of each word.
const genre = (g?: string) => g?.replace(/\b\w/g, (c) => c.toUpperCase());

const toArtist = (a: SpotifyArtist): Artist => ({
  name: a.name,
  note: genre(a.genres?.[0]),
  url: a.external_urls.spotify,
});

/**
 * Gets my top tracks and artists at build time. If the credentials are missing
 * or any request fails, it returns the fallback lists in src/data/music.ts.
 */
export async function getMusic(): Promise<MusicData> {
  const creds = credentials();
  if (!creds) {
    console.info('[spotify] No SPOTIFY_* credentials set. Using the curated rotation.');
    return CURATED;
  }
  try {
    const token = await accessToken(creds.clientId, creds.clientSecret, creds.refreshToken);
    const [favorites, top, wrapped, artists] = await Promise.all([
      api<Paging<SpotifyArtist>>('/me/top/artists?time_range=medium_term&limit=8', token),
      api<Paging<SpotifyTrack>>('/me/top/tracks?time_range=short_term&limit=10', token),
      api<Paging<SpotifyTrack>>('/me/top/tracks?time_range=long_term&limit=10', token),
      api<Paging<SpotifyArtist>>('/me/top/artists?time_range=long_term&limit=8', token),
    ]);
    if (!top.items.length || !wrapped.items.length || !artists.items.length) {
      throw new Error('Spotify returned an empty top list');
    }
    console.info(`[spotify] Live data: ${top.items.length} top tracks, ${wrapped.items.length} long-term tracks, ${artists.items.length} long-term artists.`);
    return {
      source: 'live',
      favoriteArtists: (favorites.items.length ? favorites.items : artists.items).map(toArtist),
      topTracks: top.items.map(toTrack),
      wrappedTracks: wrapped.items.map(toTrack),
      wrappedArtists: artists.items.map(toArtist),
    };
  } catch (err) {
    console.warn(`[spotify] Using the curated rotation: ${(err as Error).message}`);
    return CURATED;
  }
}
