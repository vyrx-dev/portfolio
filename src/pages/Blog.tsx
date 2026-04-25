import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { ExternalLink, X, Clock } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import Modal from "@/components/Modal";
import TabSwitcher from "@/components/TabSwitcher";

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
  rating?: number;
  category?: string;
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
    category: "personal",
  },
  {
    title: "Aula F75 review",
    date: "2026-04-26",
    tags: ["review", "keyboard", "hardware"],
    readTime: "5 min",
    rating: 4.5,
    category: "review",
    teaser: "my first mechanical keyboard. checking if the hype around thocky and creamy switches is actually real.",
    summary: "Picked this up for around ₹6k after researching budget mechanical keyboards for weeks. This is my first mechanical keyboard so I didn't have a baseline for comparison. People online described it as \"thocky\" and \"creamy,\" and I finally understand what that means. The gasket mount is incredibly soft and the pre-lubed Reaper switches feel buttery smooth right out of the box. I was a bit worried it might be too loud for late-night coding sessions. It's definitely audible enough that someone in the room knows you're typing, but the sound profile is deep and muted, not high-pitched or annoying. The build quality feels far more premium than the price suggests, though the companion software leaves a lot to be desired. Honestly, I've found myself coding and typing more just because the keyboard feels so satisfying to use.",
  },
];

// ─── RATING COMPONENT ─────────────────────────────────────────
const RatingDisplay = ({ rating, max = 5 }: { rating: number; max?: number }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }, (_, i) => {
      // Handle half stars visually if needed, but for blocks we can round or show fractional if possible.
      // Since we use blocks, let's just do solid/empty based on Math.floor
      const isFilled = i < Math.floor(rating);
      return (
        <span
          key={i}
          className={`text-[10px] ${
            isFilled
              ? "text-terminal-yellow"
              : "text-border"
          }`}
        >
          {isFilled ? "█" : "░"}
        </span>
      );
    })}
    <span className="text-[10px] text-terminal-dim ml-1.5 tabular-nums">
      {rating}/{max}
    </span>
  </div>
);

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
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-terminal-dim">
          <time dateTime={post.date}>{post.date}</time>
          <span className="text-border">|</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {post.readTime}
          </span>
        </div>
        
        {post.rating !== undefined && (
          <div className="shrink-0 mt-0.5">
            <RatingDisplay rating={post.rating} />
          </div>
        )}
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

  // group thoughts by category
  const thoughtsByCategory = THOUGHTS.reduce<Record<string, Post[]>>((acc, post) => {
    const cat = post.category ?? "uncategorized";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(post);
    return acc;
  }, {});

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

        <div className="flex items-center justify-between flex-wrap gap-y-2 mb-8">
          <TabSwitcher
            tabs={[
              { id: "tech", label: "tech" },
              { id: "thoughts", label: "thoughts" },
            ]}
            active={activeTab}
            onChange={(id) => setActiveTab(id as "tech" | "thoughts")}
            className=""
          />
          <a
            href="https://medium.com/@amitwt"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"
          >
            <ExternalLink className="w-3.5 h-3.5" /> more on medium
          </a>
        </div>

        {activeTab === "tech" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TECH.map((post) => (
              <BlogCard
                key={post.title}
                post={post}
                onClick={() => {
                  if (!post.comingSoon) setSelected(post);
                }}
              />
            ))}
          </div>
        )}

        {activeTab === "thoughts" && (
          <div>
            {Object.entries(thoughtsByCategory).map(([category, posts]) => (
              <div key={category} className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-medium text-terminal tracking-widest uppercase">
                    {category}
                  </span>
                  <div className="flex-1 h-px bg-border" />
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
              </div>
            ))}
          </div>
        )}

      </main>

      <Modal open={!!selected} onClose={() => setSelected(null)} label={selected?.title}>
        {selected && (
          <div className="p-6 relative">
            <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors duration-150" aria-label="close">
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-terminal-dim mb-2">
              <time dateTime={selected.date}>{selected.date}</time>
              <span className="text-border">|</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {selected.readTime}
              </span>
              {selected.category && (
                <>
                  <span className="text-border">|</span>
                  <span className="text-terminal-dim">{selected.category}</span>
                </>
              )}
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-3 pr-8">
              {selected.title}
            </h2>

            {selected.rating !== undefined && (
              <div className="mb-4">
                <RatingDisplay rating={selected.rating} />
              </div>
            )}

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
        )}
      </Modal>

      <Footer />
    </div>
  );
};

export default Blog;
