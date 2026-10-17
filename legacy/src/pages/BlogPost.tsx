import { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import Lightbox from "@/components/Lightbox";
import BlogThemePicker from "@/components/BlogThemePicker";
import { getPost } from "@/data/posts";
import type { BlogTheme } from "@/lib/blogTheme";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const toText = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return toText((node as { props: { children?: React.ReactNode } }).props.children);
  }
  return "";
};

type Heading = { id: string; text: string; level: number };

const getHeadings = (markdown: string): Heading[] =>
  markdown
    .split("\n")
    .map((line) => /^(#{2,3})\s+(.+)/.exec(line.trim()))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ level: m[1].length, text: m[2].trim(), id: slugify(m[2].trim()) }));

// Fixed timeline of chapters. The rail runs from the first dot to the last and
// fills to the active dot, so the current chapter lights up as you scroll and
// the fill never overshoots the final heading. Positions are measured so the
// rail always lines up with the dots exactly.
const TableOfContents = ({
  headings,
  activeIndex,
}: {
  headings: Heading[];
  activeIndex: number;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [rail, setRail] = useState({ top: 0, height: 0, fill: 0 });

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const dots = dotRefs.current;
      const first = dots[0];
      const last = dots[headings.length - 1];
      const active = dots[activeIndex];
      if (!container || !first || !last || !active) return;

      const containerTop = container.getBoundingClientRect().top;
      const centerOf = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 - containerTop;
      };
      const top = centerOf(first);
      setRail({
        top,
        height: centerOf(last) - top,
        fill: centerOf(active) - top,
      });
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeIndex, headings]);

  return (
    <nav
      aria-label="On this page"
      className="fixed top-24 hidden w-44 xl:block"
      style={{ left: "calc(50% + 29rem)" }}
    >
      <p className="mb-4 text-[10px] uppercase tracking-widest text-muted-foreground">
        On this page
      </p>
      <div ref={containerRef} className="relative">
        <span
          className="absolute left-[4px] w-px bg-border"
          style={{ top: rail.top, height: rail.height }}
          aria-hidden="true"
        />
        <span
          className="absolute left-[4px] w-px bg-terminal transition-[height] duration-300 ease-out"
          style={{ top: rail.top, height: rail.fill }}
          aria-hidden="true"
        />
        <ul className="relative flex flex-col gap-4">
          {headings.map((h, i) => {
            const active = i === activeIndex;
            const reached = i <= activeIndex;
            return (
              <li key={h.id} className="flex items-start gap-3">
                <span
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  className={`mt-[5px] h-[9px] w-[9px] shrink-0 rounded-full border transition-colors duration-300 ${
                    reached ? "border-terminal bg-terminal" : "border-border bg-background"
                  }`}
                  aria-hidden="true"
                />
                <a
                  href={`#${h.id}`}
                  className={`text-xs leading-snug transition-colors duration-200 ${
                    active
                      ? "text-terminal"
                      : reached
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {h.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    const clean = text.replace(/\n+$/, "") + "\n";
    navigator.clipboard
      .writeText(clean)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="copy code"
      className={`absolute right-2 top-2 select-none rounded bg-card px-2 py-1 text-[11px] transition-colors duration-150 focus-visible:text-terminal focus-visible:outline-none ${
        copied ? "text-terminal" : "text-muted-foreground hover:text-terminal"
      }`}
    >
      {copied ? "copied" : "copy"}
    </button>
  );
};

const COLLAPSE_AFTER_LINES = 40;

const CodeBlock = ({ children }: { children?: React.ReactNode }) => {
  const text = toText(children);
  const lineCount = text.replace(/\n+$/, "").split("\n").length;
  const collapsible = lineCount > COLLAPSE_AFTER_LINES;
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const collapsed = collapsible && !expanded;

  const collapse = () => {
    const top = ref.current ? ref.current.getBoundingClientRect().top + window.scrollY : 0;
    setExpanded(false);
    window.scrollTo({ top: Math.max(0, top - 96) });
  };

  return (
    <div ref={ref} className="relative my-5">
      <div className={collapsed ? "relative max-h-[400px] overflow-hidden rounded-md" : ""}>
        <pre>{children}</pre>
        {collapsed && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="absolute inset-x-0 bottom-0 flex h-28 items-end justify-center bg-linear-to-t from-card via-card/80 to-transparent pb-3 text-[11px] text-muted-foreground transition-colors duration-150 hover:text-terminal focus-visible:text-terminal focus-visible:outline-none"
          >
            expand
          </button>
        )}
      </div>
      {collapsible && expanded && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={collapse}
            className="text-[11px] text-muted-foreground transition-colors duration-150 hover:text-terminal focus-visible:text-terminal focus-visible:outline-none"
          >
            collapse
          </button>
        </div>
      )}
      <CopyButton text={text} />
    </div>
  );
};

const createComponents = (onImageClick: (src: string) => void): Components => ({
  h2: ({ children }) => (
    <h2
      id={slugify(toText(children))}
      className="scroll-mt-24 mt-8 mb-3 text-base font-semibold text-foreground"
    >
      <span className="mr-2 font-normal text-terminal/60">##</span>
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      id={slugify(toText(children))}
      className="scroll-mt-24 mt-6 mb-2 text-sm font-semibold text-foreground"
    >
      <span className="mr-2 font-normal text-terminal/60">###</span>
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="my-4 text-sm leading-relaxed text-foreground">{children}</p>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-terminal hover:underline underline-offset-4"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="my-4 flex flex-col gap-1.5 text-sm text-foreground">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-4 flex flex-col gap-1.5 text-sm text-foreground">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="flex gap-2">
      <span className="text-terminal" aria-hidden="true">
        ▸
      </span>
      <span className="leading-relaxed">{children}</span>
    </li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-5 rounded-r border-l-2 border-terminal/40 bg-terminal/5 py-2 pl-4 text-sm italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  img: ({ src, alt }) => {
    if (typeof src !== "string") return null;
    return (
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
        onClick={() => onImageClick(src)}
        className="my-8 max-h-[600px] w-auto mx-auto rounded-md border border-border object-contain cursor-zoom-in shadow-sm"
      />
    );
  },
  code: ({ className, children }) => {
    const isBlock = className?.includes("language-") || toText(children).includes("\n");
    if (isBlock) {
      return (
        <code className="block overflow-x-auto rounded-md border border-border bg-card p-4 pr-16 text-[13px] leading-relaxed text-foreground">
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-card px-1.5 py-0.5 text-[13px] text-terminal">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
});

const NotFoundState = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <NavBar />
    <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-16">
      <p className="text-sm text-muted-foreground">That post doesn't exist.</p>
    </main>
    <Footer />
  </div>
);

const BlogPost = () => {
  const { slug } = useParams();
  const post = slug ? getPost(slug) : undefined;

  const [zoomed, setZoomed] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>("");
  // Always start with "dark" — theme does not persist between blog posts
  const [theme, setTheme] = useState<BlogTheme>("dark");

  const components = useMemo(() => createComponents(setZoomed), []);
  const headings = useMemo(() => (post ? getHeadings(post.content) : []), [post]);
  const activeIndex = Math.max(
    0,
    headings.findIndex((h) => h.id === activeId),
  );

  // Active heading = the last one scrolled above the offset line. At the very
  // bottom of the page the final heading wins, so trailing chapters (which can't
  // scroll to the top) still light up.
  useEffect(() => {
    if (headings.length === 0) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const doc = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
      if (atBottom) {
        setActiveId(headings[headings.length - 1].id);
        return;
      }
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 120) current = h.id;
        else break;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [headings]);

  if (!post) return <NotFoundState />;

  return (
    <div className="min-h-screen bg-background flex flex-col" data-reading-theme={theme}>
      <Helmet>
        <title>{post.title} | amit</title>
        <meta name="description" content={post.excerpt} />
        <link rel="canonical" href={`https://heyamit.dev/blog/${post.slug}`} />
        <meta property="og:title" content={`${post.title} | amit`} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:url" content={`https://heyamit.dev/blog/${post.slug}`} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={post.ogImage ? `https://heyamit.dev${post.ogImage}` : "https://heyamit.dev/og-image.png"} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={post.ogImage ? `https://heyamit.dev${post.ogImage}` : "https://heyamit.dev/og-image.png"} />
      </Helmet>

      <NavBar />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-20">
        <article>
          <div className="flex items-center justify-between gap-3 mb-3">
            <time dateTime={post.date} className="text-xs text-terminal-dim">
              {post.date}
            </time>
            <BlogThemePicker value={theme} onChange={setTheme} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {post.title}
          </h1>

          <div className="mt-6">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
              {post.content}
            </ReactMarkdown>
          </div>
        </article>
      </main>

      {headings.length >= 2 && (
        <TableOfContents headings={headings} activeIndex={activeIndex} />
      )}

      {zoomed && <Lightbox src={zoomed} onClose={() => setZoomed(null)} />}

      <Footer />
    </div>
  );
};

export default BlogPost;
