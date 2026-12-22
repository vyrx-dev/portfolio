export type NavLink = {
  readonly to: string;
  readonly label: string;
};

export type SocialLink = {
  readonly label: string;
  readonly url: string;
};

export type SiteConfig = {
  readonly name: string;
  readonly fullName: string;
  readonly stack: readonly string[];
  readonly role: string;
  readonly bio: string;
  readonly domain: string;
  readonly email: string;
  readonly showResume: boolean;
  readonly github: string;
  readonly handle: string;
  readonly aliases: readonly string[];
  readonly supportUrl: string;
  readonly socials: readonly SocialLink[];
  readonly nav: readonly NavLink[];
  readonly seo: {
    readonly title: string;
    readonly description: string;
    readonly ogImage: string;
    readonly ogImageAlt: string;
    readonly siteName: string;
    readonly locale: string;
    readonly twitter: string;
  };
  readonly analytics: {
    readonly vercel: boolean;
    readonly speedInsights: boolean;
  };
};

const domain = "https://heyamit.dev";
const handle = "vyrx";
const github = "vyrx-dev";
const bio = "backend engineer who also loves building terminal tools and mobile apps";

export const site = {
  name: "amit",
  fullName: "Amit",
  role: "backend engineer",
  stack: [
    "Go",
    "Redis",
    "Docker",
    "Linux",
    "Git",
    "Bash",
    "Lua",
    "JavaScript",
    "Dart",
    "Flutter",
    "Riverpod",
    "Firebase",
    "SQLite",
    "Vercel",
  ],
  bio,
  domain,
  showResume: false,
  email: "theamit.969@gmail.com",
  github,
  handle,
  aliases: [handle, "amitwt", github],
  supportUrl: "https://ko-fi.com/vyrxx",
  socials: [
    { label: "GitHub", url: `https://github.com/${github}` },
    { label: "X", url: "https://x.com/amitwt" },
    { label: "LinkedIn", url: "https://linkedin.com/in/vyrx" },
    { label: "medium", url: "https://medium.com/@amitwt" },
    { label: "reddit", url: "https://reddit.com/user/Amit7985" },
  ],
  nav: [
    { to: "/projects", label: "projects" },
    { to: "/blog", label: "blog" },
    { to: "/gears", label: "about" },
  ],
  seo: {
    title: "Amit | Go backend engineer",
    description:
      "Amit is a backend engineer working primarily in Go. Explore his terminal tools, Linux projects, mobile apps and writing.",
    ogImage: "/og-image.jpg",
    ogImageAlt:
      "Amit's portfolio — an ASCII portrait, tech stack tags and a GitHub contribution graph on a dark gruvbox background.",
    siteName: new URL(domain).host,
    locale: "en_US",
    twitter: "@amitwt",
  },
  analytics: {
    vercel: true,
    speedInsights: true,
  },
} as const satisfies SiteConfig;

export const absoluteUrl = (path: string): string => new URL(path, site.domain).href;
