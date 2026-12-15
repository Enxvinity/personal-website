export type Group = 'work' | 'offscreen';

export interface IndexItem {
  /** Two-digit index shown in the list, e.g. "01". */
  index: string;
  group: Group;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
  tags: string[];
  /** Subtle status tag such as "Private Repo". */
  badge?: string;
  /** Renders a "Visit Live Site ↗" button in the Inspector when set. */
  liveUrl?: string;
  /** Renders a "View on GitHub ↗" button in the Inspector when set. */
  githubUrl?: string;
  /**
   * GitHub repo name under Enxvinity. When set, the summary and tags are replaced at
   * build time by the repo's description and detected languages/topics; the values
   * written here are the offline fallback.
   */
  repo?: string;
  /** Internal page the row itself links to (the row navigates on click). */
  href?: string;
  /** Internal page button in the Inspector, e.g. "Open Music Page →". */
  pageLink?: { label: string; href: string };
  /**
   * Photo slot in the Inspector. Drop images into public/images/<dir>/ and rebuild;
   * until then a bordered "coming soon" frame is shown.
   */
  gallery?: { dir: string; emptyLabel: string; images?: string[] };
}

export const items: IndexItem[] = [
  {
    index: '01',
    group: 'work',
    title: 'Sparsh Skin Studio',
    category: 'Client Production',
    summary:
      'I redesigned the website for a Calgary skincare studio, cleaned up their vector logo and redid their local SEO. I also moved the site off an old site builder onto static hosting, so it loads fast.',
    highlights: [
      'Custom responsive layout, service navigation and local search structure',
      'Static hosting on Cloudflare Pages, so there’s no server to run or maintain',
    ],
    tags: ['TypeScript', 'HTML/CSS', 'Cloudflare Pages', 'Local SEO'],
    liveUrl: 'https://sparshskinstudio.ca',
  },
  {
    index: '02',
    group: 'work',
    title: 'Green Bay Bible Camp Time System',
    category: 'Full-Stack Capstone',
    summary:
      'A staff time-tracking and payroll app for Green Bay Bible Camp. I led the admin dashboard and the payroll engine.',
    highlights: [
      'Staff clock in by scanning a rotating signed QR code, with a Wi-Fi check to confirm they’re on site',
      'Payroll engine that applies B.C. statutory holiday rules and admin schedule overrides',
    ],
    tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'],
    badge: 'Private Repo',
  },
  {
    index: '03',
    group: 'work',
    title: 'Little Steps',
    category: 'Web Application',
    summary: 'Daycare management web app with parent-facing views, waitlist workflows, and staff/admin dashboards.',
    highlights: ['Parent-facing views and waitlist workflows', 'Separate dashboards for staff and admins'],
    tags: ['Next.js', 'TypeScript', 'React', 'Supabase'],
    githubUrl: 'https://github.com/Enxvinity/littlesteps-daycare',
    repo: 'littlesteps-daycare',
  },
  {
    index: '04',
    group: 'offscreen',
    title: 'Hiking',
    category: 'Outdoors',
    summary:
      "I love the outdoors! Some recent hikes I've been on: Arethusa Cirque, Ptarmigan Cirque, King Creek Ridge, and other mountain trails within driving distance of Calgary.",
    highlights: [
      'Recent routes: Arethusa Cirque, Ptarmigan Cirque and King Creek Ridge',
      'Mostly moderate cirque and ridge hikes in the Alberta Rockies',
    ],
    tags: ['Canadian Rockies', 'Alberta', 'Day Hikes'],
  },
  {
    index: '05',
    group: 'offscreen',
    title: 'Video Games',
    category: 'Gaming & Modding',
    summary:
      'Outside of coding and hiking, I split my gaming time between competitive multiplayer, single-player story games, and modding.',
    highlights: [
      'Competitive multiplayer: Marvel Rivals on a 240Hz PC setup',
      'Single-player: Wolverine and other story-driven games',
      'Modding: custom Minecraft Fabric modpacks, datapacks and server tweaks',
    ],
    tags: ['Marvel Rivals', 'Wolverine', 'Minecraft Fabric', '240Hz PC'],
  },
  {
    index: '06',
    group: 'offscreen',
    title: 'Painting',
    category: 'Arts & Crafts',
    summary:
      "I got into painting a lot recently, even if I haven't had as much time for it lately. It's a nice way to unplug from screens in my downtime.",
    highlights: ['Acrylic painting on canvas when I get some downtime', 'Some finished pieces, from an album cover to ocean and night scenes'],
    tags: ['Painting', 'Arts & Crafts'],
    gallery: { dir: 'painting', emptyLabel: 'Gallery coming soon' },
  },
  {
    index: '07',
    group: 'offscreen',
    title: 'Music',
    category: 'Spotify & Rotation',
    summary:
      "Music is always on while I'm coding, driving, or at the gym. Check out my favorite artists, current top songs, and 2026 Wrapped on my music page.",
    highlights: ["My favorite artists, what's on repeat right now, and my 2026 Wrapped", 'A link to my Spotify profile'],
    tags: ['Spotify', 'Hip-Hop', '2026 Wrapped'],
    href: '/music',
    pageLink: { label: 'Open Music Page →', href: '/music' },
  },
  {
    index: '08',
    group: 'offscreen',
    title: 'Cooking & Baking',
    category: 'Kitchen',
    summary:
      'I love cooking and baking from scratch, from crispy savory dishes to homemade desserts and treats.',
    highlights: [
      'Savory cooking: crispy chilli paneer, momos and rice paper tofu patties',
      'Baking and desserts: cookies, cakes, homemade jellies and other treats',
    ],
    tags: ['Cooking', 'Baking', 'Desserts'],
    gallery: { dir: 'food', emptyLabel: 'Photos coming soon' },
  },
];

export interface ArchiveEntry {
  title: string;
  summary: string;
  tags: string[];
  badge?: string;
  liveUrl?: string;
}

/** Curated entries for /projects ("Featured & Archival Work"). */
export const archive: ArchiveEntry[] = [
  {
    title: 'Sparsh Skin Studio',
    summary: 'I rebuilt the website and local SEO for a Calgary skincare studio.',
    tags: ['TypeScript', 'HTML/CSS', 'Cloudflare Pages'],
    badge: 'Client Site',
    liveUrl: 'https://sparshskinstudio.ca',
  },
  {
    title: 'Green Bay Bible Camp Time System',
    summary: 'Staff time tracking and payroll. People clock in by scanning a rotating signed QR code, and a Wi-Fi check makes sure they’re actually on site.',
    tags: ['Next.js', 'TypeScript', 'Supabase'],
    badge: 'Private Repo',
  },
  {
    title: 'LlamaSMP',
    summary:
      'I co-founded and ran LlamaSMP from 2022 to 2025. It was a custom Minecraft server on Oracle Cloud with 150+ active players.',
    tags: ['Oracle Cloud', 'Linux', 'Server Admin'],
    badge: 'Archival',
  },
];

export const links = {
  github: 'https://github.com/Enxvinity',
  linkedin: 'https://www.linkedin.com/in/hardyahuja',
} as const;
