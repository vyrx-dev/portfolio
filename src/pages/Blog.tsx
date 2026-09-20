import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { POSTS } from "@/data/posts";

type FilterId = "all" | "tech" | "off-topic";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "all" },
  { id: "tech", label: "tech" },
  { id: "off-topic", label: "off-topic" },
];

const TECH_TAGS = new Set(["neovim", "linux", "ai", "mcp", "productivity", "software-engineering", "go", "tui"]);

const isTech = (tags: string[]): boolean => tags.some((t) => TECH_TAGS.has(t));

const Blog = () => {
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const filtered = activeFilter === "all"
    ? POSTS
    : POSTS.filter((p) => (activeFilter === "tech" ? isTech(p.tags) : !isTech(p.tags)));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>Blog | vyrx</title>
        <meta name="description" content="writing by Amit (vyrx) — go, linux, neovim, and building in public." />
        <link rel="canonical" href="https://heyamit.dev/blog" />
      </Helmet>

      <NavBar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-16 pb-8">
        <h1 className="sr-only">Blog</h1>

        {/* filter tabs */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            {FILTERS.map((f, i) => (
              <div key={f.id} className="flex items-center gap-3">
                {i > 0 && <span className="text-border">/</span>}
                <button
                  onClick={() => setActiveFilter(f.id)}
                  className={`text-xs transition-colors duration-150 cursor-pointer ${activeFilter === f.id
                      ? "text-terminal"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {f.label}
                </button>
              </div>
            ))}
          </div>
          <a
            href="https://medium.com/@amitwt"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-75"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
              <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
            </svg>
            medium
          </a>
        </div>

        <ul className="flex flex-col divide-y divide-border/60">
          {filtered.map((post) => (
            <li key={post.slug}>
              <Link to={`/blog/${post.slug}`} className="group flex items-baseline gap-3 py-4">
                <time dateTime={post.date} className="text-xs text-terminal-dim tabular-nums shrink-0">
                  {post.date}
                </time>
                <span className="text-sm font-medium text-foreground group-hover:text-terminal transition-colors duration-150 truncate">
                  {post.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
