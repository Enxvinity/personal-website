// Build-time environment variables. All optional: the build falls back to curated data without them.
interface ImportMetaEnv {
  /** Raises the GitHub API rate limit for the build-time repo fetches. */
  readonly GITHUB_TOKEN?: string;
  readonly SPOTIFY_CLIENT_ID?: string;
  readonly SPOTIFY_CLIENT_SECRET?: string;
  readonly SPOTIFY_REFRESH_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
