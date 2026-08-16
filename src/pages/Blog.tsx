import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { POSTS } from "@/data/posts";

const Blog = () => {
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

        <ul className="flex flex-col divide-y divide-border/60">
          {POSTS.map((post) => (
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
