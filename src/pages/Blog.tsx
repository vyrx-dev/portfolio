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
        <link rel="canonical" href="https://vyrx.dev/blog" />
      </Helmet>

      <NavBar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-16 pb-8">
        <h1 className="sr-only">Blog</h1>

        {/* filter pills */}
        <div className="flex items-center gap-1 mb-8">
          {FILTERS.map((f, i) => (
            <div key={f.id} className="flex items-center">
              {i > 0 && <span className="text-border mx-1">/</span>}
              <button
                onClick={() => setActiveFilter(f.id)}
                className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${activeFilter === f.id
                    ? "bg-card text-terminal border-terminal/30"
                    : "text-muted-foreground border-border hover:text-foreground"
                  }`}
              >
                {f.label}
              </button>
            </div>
          ))}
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
