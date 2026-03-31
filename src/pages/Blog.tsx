import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { ExternalLink, X, Clock } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

// ─── POST DATA ─────────────────────────────────────────────────
interface Post {
  title: string;
  date?: string;
  tags: string[];
  teaser: string;
  summary: string;
  url?: string;
  readTime?: string;
  comingSoon?: boolean;
}

const TECH: Post[] = [
  {
    title: "Stop treating your context window like a garbage disposal",
    date: "2026-02-04",
    tags: ["ai", "mcp", "software-engineering"],
    readTime: "2 min",
    teaser: "my weekly MCP cost dropped 75%. one architectural decision made the difference.",
    summary:
      "Every MCP session was loading all tool schemas upfront, regardless of whether the agent would use them. Thousands of tokens gone before the agent even starts working. I switched to lazy-loading, where a tool's schema only enters the context when the agent requests it, and added a relevance score to cycle out stale context. Weekly cost dropped from around 4000 to 1000 rupees with zero change in output quality.",
    url: "https://medium.com/@amitwt/stop-treating-your-context-window-like-a-garbage-disposal-999171771878",
  },
  {
    title: "I tried neovim for 6 months as a college student",
    date: "2025-07-23",
    tags: ["neovim", "productivity", "linux"],
    readTime: "7 min",
    teaser: "six months with neovim during college. here's what that actually looked like.",
    summary: "VSCode was getting slow and I kept seeing devs navigate code without ever reaching for the mouse. So I switched to neovim in my second year and committed to it. The first week was miserable. By week three I had a functioning setup and the speed difference was obvious. Eventually I outgrew lazyvim and rewrote my entire config from scratch. Now every plugin and keybind is something I deliberately chose and understand. This post covers the full arc from that first painful week to where I am now.",
    url: "https://medium.com/@amitwt/im-a-college-student-who-tried-neovim-for-6-months-here-s-what-actually-happened-c16342339536",
  },
  {
    title: "Obsidian changed how i think, not just how i take notes",
    tags: [],
    teaser: "what happened to my brain after a year of using linked notes.",
    summary: "",
    comingSoon: true,
  },
];

const THOUGHTS: Post[] = [
  {
    title: "Am i still normal?",
    date: "2026-03-31",
    tags: ["personal", "life"],
    readTime: "3 min",
    teaser: "since when did having the same tastes become a requirement to be seen as normal?",
    summary: "I don't follow popular artists, quit Instagram a year ago, never been to a club. None of this is something I'm ashamed of, but I keep getting judged for it by close friends and family. Somewhere along the way, shared consumption became the price of admission to being \"normal.\" I'm not trying to catch up. I just wish they'd extend the same courtesy back.",
    url: "https://medium.com/@amitwt/am-i-still-normal-737d3b565d06",
  },
];

// ─── COMPONENT ─────────────────────────────────────────────────
const BlogCard = ({
  post,
  onClick,
}: {
  post: Post;
  onClick: () => void;
}) => {
  if (post.comingSoon) {
    return (
      <div className="p-4 border border-border/50 rounded-sm opacity-40 cursor-default flex flex-col">
        <div className="flex items-center gap-2 text-xs text-terminal-dim mb-2">
          <span className="px-1.5 py-0.5 border border-terminal-dim/40 rounded-sm text-[10px]">
            coming soon
          </span>
        </div>
        <h2 className="text-sm font-medium text-foreground/60 leading-snug mb-2">
          {post.title}
        </h2>
        <p className="text-xs text-muted-foreground/60 leading-relaxed">
          {post.teaser}
        </p>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className="text-left p-4 border border-border rounded-sm hover:border-terminal/30 transition-all duration-150 group flex flex-col"
    >
      <div className="flex items-center gap-2 text-xs text-terminal-dim mb-2">
        <time dateTime={post.date}>{post.date}</time>
        <span className="text-border">|</span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {post.readTime}
        </span>
      </div>
      <h2 className="text-sm font-medium text-foreground group-hover:text-terminal transition-colors duration-150 leading-snug mb-2">
        {post.title}
      </h2>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {post.teaser}
      </p>
    </button>
  );
};

const Blog = () => {
  const [selected, setSelected] = useState<Post | null>(null);
  const [activeTab, setActiveTab] = useState<"tech" | "thoughts">("tech");

  useEffect(() => {
    if (!selected) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selected]);

  const posts = activeTab === "tech" ? TECH : THOUGHTS;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-20 pb-8">
        <Helmet>
          <title>Blog | vyrx</title>
          <meta name="description" content="writing by Amit (vyrx) — flutter, linux, neovim, and building in public." />
          <link rel="canonical" href="https://vyrx.dev/blog" />
          <meta property="og:title" content="Blog | vyrx" />
          <meta property="og:description" content="flutter, linux, neovim, and building in public." />
          <meta property="og:url" content="https://vyrx.dev/blog" />
          <meta property="og:image" content="https://vyrx.dev/og-image.png" />
        </Helmet>

        <h1 className="sr-only">blog</h1>

        {/* ── TAB SWITCHER ── */}
        <div className="flex items-center gap-1 mb-8">
          <button
            onClick={() => setActiveTab("tech")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${
              activeTab === "tech"
                ? "bg-card text-terminal border-terminal/30"
                : "text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            tech
          </button>
          <span className="text-border mx-1">/</span>
          <button
            onClick={() => setActiveTab("thoughts")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${
              activeTab === "thoughts"
                ? "bg-card text-terminal border-terminal/30"
                : "text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            thoughts
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {posts.map((post) => (
            <BlogCard
              key={post.title}
              post={post}
              onClick={() => {
                if (!post.comingSoon) setSelected(post);
              }}
            />
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="https://medium.com/@amitwt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"
          >
            more on medium/@amitwt
          </a>
        </div>
      </main>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-background/80 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div
            className="w-full max-w-lg border border-border rounded-sm bg-card p-6 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors duration-150"
              aria-label="close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-terminal-dim mb-2">
              <time dateTime={selected.date}>{selected.date}</time>
              <span className="text-border">|</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {selected.readTime}
              </span>
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-3 pr-8">
              {selected.title}
            </h2>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {selected.tags.map((t) => (
                <span
                  key={t}
                  className="text-[10px] px-1.5 py-0.5 border border-border rounded-sm text-terminal-dim"
                >
                  {t}
                </span>
              ))}
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              {selected.summary}
            </p>

            {selected.url && (
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-terminal/30 rounded-sm text-terminal hover:bg-terminal/10 transition-colors duration-150"
              >
                read on medium <ExternalLink className="w-3 h-3" />
              </a>
            )}


          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Blog;
