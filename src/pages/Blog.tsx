import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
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
              <Link to={`/blog/${post.slug}`} className="group block py-5">
                <time dateTime={post.date} className="text-xs text-terminal-dim">
                  {post.date}
                </time>
                <h2 className="mt-1.5 text-sm font-medium text-foreground group-hover:text-terminal transition-colors duration-150">
                  {post.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {post.excerpt}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 pt-6 border-t border-border/40 flex justify-center">
          <a
            href="https://medium.com/@amitwt"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"
          >
            more on medium <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
