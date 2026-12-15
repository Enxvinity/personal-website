// My Spotify profile. To change it: Spotify app, profile, ⋯, Share, Copy link to profile.
export const SPOTIFY_PROFILE_URL = 'https://open.spotify.com/user/1oxoipa1pehjp2kmcv9zr8p6p';

export interface Track {
  title: string;
  artist: string;
  album: string;
  url: string;
}

export interface Artist {
  name: string;
  /** Short line shown next to the name, e.g. a genre or why you like them. */
  note?: string;
  url: string;
}

/** Spotify search link, used for curated entries so no track or artist IDs have to be looked up. */
export const spotifySearch = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;

const kanye = (title: string, album: string): Track => ({
  title,
  artist: 'Kanye West',
  album,
  url: spotifySearch(`${title} Kanye West`),
});

export const musicIntro =
  "I listen to a lot of hip-hop, and Kanye West is the artist I always come back to. Music is on pretty much all the time, whether I'm coding, driving or at the gym.";

/** Shown under Favorite Artists when Spotify can't be reached. When it can, my live top artists replace these. */
export const curatedFavoriteArtists: Artist[] = [
  { name: 'Kanye West', note: 'Hip-hop', url: spotifySearch('Kanye West') },
];

// ---------------------------------------------------------------------------
// Fallback lists. The build uses these when the SPOTIFY_* env vars aren't set
// (see README.md) or Spotify can't be reached.
// ---------------------------------------------------------------------------

export const curatedTopTracks: Track[] = [
  kanye('Runaway', 'My Beautiful Dark Twisted Fantasy'),
  kanye('Flashing Lights', 'Graduation'),
  kanye("Can't Tell Me Nothing", 'Graduation'),
  kanye('POWER', 'My Beautiful Dark Twisted Fantasy'),
  kanye('Heartless', '808s & Heartbreak'),
  kanye('Good Morning', 'Graduation'),
  kanye('Ultralight Beam', 'The Life Of Pablo'),
  kanye('Bound 2', 'Yeezus'),
  kanye('Off The Grid', 'Donda'),
  kanye('Through The Wire', 'The College Dropout'),
];

export const curatedWrappedTracks: Track[] = [
  kanye('Stronger', 'Graduation'),
  kanye('All Of The Lights', 'My Beautiful Dark Twisted Fantasy'),
  kanye('Devil In A New Dress', 'My Beautiful Dark Twisted Fantasy'),
  kanye('Homecoming', 'Graduation'),
  kanye('Jesus Walks', 'The College Dropout'),
  kanye('Touch The Sky', 'Late Registration'),
  kanye('Gold Digger', 'Late Registration'),
  kanye('Black Skinhead', 'Yeezus'),
  kanye('Father Stretch My Hands Pt. 1', 'The Life Of Pablo'),
  kanye('Champion', 'Graduation'),
];

export const curatedWrappedArtists: Artist[] = [{ name: 'Kanye West', note: 'Hip-hop', url: spotifySearch('Kanye West') }];
