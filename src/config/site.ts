export type NavLink = {
  readonly to: string;
  readonly key: string;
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
  readonly currentProject: SocialLink & { private: boolean };
  readonly domain: string;
  readonly email: string;
  readonly showResume: boolean;
  readonly github: string;
  readonly lastfm: string;
  readonly handle: string;
  readonly aliases: readonly string[];
  readonly support: readonly SocialLink[];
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
  bio: "I also love building terminal tools and mobile apps.",
  currentProject: { label: "obar", url: `https://github.com/${github}/obar`, private: true },
  domain,
  showResume: false,
  email: "theamit.969@gmail.com",
  github,
  lastfm: "https://last.fm/user/Amit-69",
  handle,
  aliases: [handle, "amitwt", github],
  support: [
    {
      label: "GitHub Sponsors",
      url: `https://github.com/sponsors/${github}`,
    },
    { label: "Ko-fi", url: "https://ko-fi.com/vyrxx" },
    {
      label: "Buy Me a Coffee",
      url: "https://www.buymeacoffee.com/vyrx",
    },
    { label: "PayPal", url: "https://paypal.me/vyrxxx" },
  ],
  socials: [
    { label: "GitHub", url: `https://github.com/${github}` },
    { label: "X", url: "https://x.com/amitwt" },
    { label: "LinkedIn", url: "https://linkedin.com/in/vyrx" },
    { label: "medium", url: "https://medium.com/@amitwt" },
    { label: "reddit", url: "https://reddit.com/user/Amit7985" },
  ],
  nav: [
    { to: "/projects", label: "projects", key: "p" },
    { to: "/blog", label: "blog", key: "b" },
    { to: "/gears", label: "gears", key: "g" },
  ],
  seo: {
    title: "Amit | Go backend engineer",
    description:
      "Amit is a backend engineer working primarily in Go. Explore his terminal tools, Linux projects, mobile apps and writing.",
    ogImage: "/og/_site.png",
    ogImageAlt: "Amit · home",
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
