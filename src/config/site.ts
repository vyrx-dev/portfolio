export type NavLink = {
  readonly to: string;
  readonly key: string;
  readonly label: string;
};

export type SocialLink = {
  readonly label: string;
  readonly url: string;
  readonly key?: string;
};

export type PageMeta = {
  readonly title: string;
  readonly description: string;
};

export type SiteConfig = {
  readonly name: string;
  readonly fullName: string;
  readonly stack: readonly string[];
  readonly role: string;
  readonly bio: string;
  readonly currentProject: SocialLink;
  readonly domain: string;
  readonly email: string;
  readonly showResume: boolean;
  readonly github: string;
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
    readonly pages: Readonly<Record<string, PageMeta>>;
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
  currentProject: { label: "obar", url: `https://github.com/${github}/obar` },
  domain,
  showResume: false,
  email: "theamit.969@gmail.com",
  github,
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
    { label: "GitHub", url: `https://github.com/${github}`, key: "G" },
    { label: "X", url: "https://x.com/amitwt", key: "x" },
    { label: "LinkedIn", url: "https://linkedin.com/in/vyrx", key: "l" },
    { label: "medium", url: "https://medium.com/@amitwt" },
    { label: "reddit", url: "https://reddit.com/user/Amit7985" },
  ],
  nav: [
    { to: "/projects", label: "projects", key: "p" },
    { to: "/blog", label: "blog", key: "b" },
    { to: "/gears", label: "gears", key: "g" },
  ],
  seo: {
    title: "Amit",
    description: "backend engineer who also builds terminal tools.",
    ogImage: "/og/_site.png?v=5",
    ogImageAlt: "Amit · home",
    siteName: "Amit",
    locale: "en_US",
    twitter: "@amitwt",
    pages: {
      "/": {
        title: "Amit",
        description: "backend engineer who also builds terminal tools.",
      },
      "/blog": {
        title: "Blog | Amit",
        description: "Writings on programming, computer science, and more.",
      },
      "/projects": {
        title: "Projects | Amit",
        description: "Some of the projects I've worked on.",
      },
      "/gears": {
        title: "Gears | Amit",
        description: "Gear and software I use every day.",
      },
      "/contributions": {
        title: "Contributions | Amit",
        description: "Places I've worked and what I built.",
      },
      "/photos": {
        title: "Photos | Amit",
        description: "Some photos I've taken.",
      },
      "/archives": {
        title: "Archives | Amit",
        description: "Things I've enjoyed and goals I'm working on.",
      },
      "/support": {
        title: "Support | Amit",
        description: "Ways to support my work.",
      },
      "/404": {
        title: "404 | Amit",
        description: "Page not found.",
      },
    },
  },
  analytics: {
    vercel: true,
    speedInsights: true,
  },
} as const satisfies SiteConfig;

export const getPageMeta = (path: string): PageMeta | undefined =>
  (site.seo.pages as Readonly<Record<string, PageMeta>>)[path];

export const absoluteUrl = (path: string): string => new URL(path, site.domain).href;
