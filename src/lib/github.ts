export interface Repo {
  name: string;
  displayName: string;
  description: string | null;
  language: string | null;
  updatedYear: string | null;
  url: string;
}

interface GitHubRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  fork: boolean;
  pushed_at: string | null;
  updated_at: string | null;
  topics?: string[];
}

/** Live summary + tags for a single repo, used by home page item 03. */
export interface RepoDetail {
  description: string | null;
  tags: string[];
}

const USER = 'Enxvinity';
const API = 'https://api.github.com';

/** GET a GitHub API path. Throws on network errors, timeouts and non-2xx responses. */
async function gh<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'astro-portfolio-build',
  };
  // Optional: set GITHUB_TOKEN in the build environment to get past the 60 requests/hour anonymous limit.
  const token = import.meta.env.GITHUB_TOKEN as string | undefined;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GitHub API responded ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** Names that read better than the automatic formatter can manage. */
const NAME_OVERRIDES: Record<string, string> = {
  'imr-marvel-portal': 'IMR Marvel Portal',
  'littlesteps-daycare': 'Little Steps Daycare',
};
const SMALL_WORDS = new Set(['and', 'or', 'of', 'the', 'a', 'an', 'to', 'for', 'in', 'on']);

export function formatName(name: string): string {
  if (NAME_OVERRIDES[name]) return NAME_OVERRIDES[name];
  return name
    .replace(/\.+$/, '') // trailing dots, e.g. "Songs."
    .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase → words
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

const repoUrl = (name: string) => `https://github.com/${USER}/${name}`;

/** Used when the API is unreachable or rate-limited, so the build never fails. */
const FALLBACK: Repo[] = [
  { name: 'imr-marvel-portal', description: 'Full-stack Marvel movie catalog web app.', language: 'TypeScript' },
  {
    name: 'littlesteps-daycare',
    description: 'Daycare management web app with parent-facing views, waitlist workflows, and staff/admin dashboards.',
    language: 'TypeScript',
  },
  { name: 'TimsClone', description: null, language: null },
  { name: 'Spotify-Sort-Explicit-and-Non-Explicit-Songs.', description: null, language: null },
].map((r) => ({ ...r, displayName: formatName(r.name), updatedYear: null, url: repoUrl(r.name) }));

export async function getRepos(): Promise<{ repos: Repo[]; source: 'api' | 'fallback' }> {
  try {
    const data = await gh<GitHubRepo[]>(`/users/${USER}/repos?sort=updated&per_page=100`);
    const repos = data
      .filter((r) => !r.fork && r.name.toLowerCase() !== USER.toLowerCase()) // skip forks + profile README repo
      .map((r) => ({
        name: r.name,
        displayName: formatName(r.name),
        description: r.description,
        language: r.language,
        updatedYear: (r.pushed_at ?? r.updated_at)?.slice(0, 4) ?? null,
        url: r.html_url,
      }));

    if (repos.length === 0) throw new Error('No public, non-fork repositories returned');
    return { repos, source: 'api' };
  } catch (err) {
    console.warn(`[github] Using fallback repo list: ${(err as Error).message}`);
    return { repos: FALLBACK, source: 'fallback' };
  }
}

/** Display labels for GitHub topics. Includes the misspelled "netxjs" topic on littlesteps-daycare. */
const TOPIC_LABELS: Record<string, string> = {
  nextjs: 'Next.js',
  netxjs: 'Next.js',
  'next-js': 'Next.js',
  react: 'React',
  reactjs: 'React',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  supabase: 'Supabase',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  tailwindcss: 'Tailwind CSS',
  tailwind: 'Tailwind CSS',
  css: 'CSS',
  html: 'HTML',
  nodejs: 'Node.js',
  vercel: 'Vercel',
};

const topicLabel = (t: string) =>
  TOPIC_LABELS[t] ?? t.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

/** Languages that make up at least this share of the repo's code count as stack tags. */
const MIN_LANGUAGE_SHARE = 0.05;
const MAX_TAGS = 6;

/**
 * Fetch a repo's description and build stack tags from its main languages and topics.
 * Returns null if GitHub can't be reached, so callers keep their hardcoded fallback.
 */
export async function getRepoDetail(name: string): Promise<RepoDetail | null> {
  try {
    const [repo, languages] = await Promise.all([
      gh<GitHubRepo>(`/repos/${USER}/${name}`),
      gh<Record<string, number>>(`/repos/${USER}/${name}/languages`).catch(() => ({}) as Record<string, number>),
    ]);

    const total = Object.values(languages).reduce((a, b) => a + b, 0);
    const mainLanguages = Object.entries(languages)
      .filter(([, bytes]) => total > 0 && bytes / total >= MIN_LANGUAGE_SHARE)
      .sort((a, b) => b[1] - a[1])
      .map(([lang]) => lang);
    if (mainLanguages.length === 0 && repo.language) mainLanguages.push(repo.language);

    const seen = new Set<string>();
    const tags = [...mainLanguages, ...(repo.topics ?? []).map(topicLabel)].filter((t) => {
      const key = t.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { description: repo.description?.trim() || null, tags: tags.slice(0, MAX_TAGS) };
  } catch (err) {
    console.warn(`[github] Using fallback data for ${name}: ${(err as Error).message}`);
    return null;
  }
}
