import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="mt-auto max-w-4xl mx-auto w-full px-6 pt-3 pb-4 border-t border-border/30">
      <div className="flex items-center justify-between text-xs text-terminal-dim">
        <span>vyrx &copy; {new Date().getFullYear()}</span>

        <div className="flex items-center gap-4">
          <Link
            to="/gears"
            className="text-muted-foreground hover:text-terminal transition-colors duration-150"
          >
            gears
          </Link>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-terminal transition-colors duration-150"
          >
            top
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
