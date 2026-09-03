import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const getISTTime = () =>
  new Date().toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).toLowerCase();

const Footer = () => {
  const [time, setTime] = useState(getISTTime);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  useEffect(() => {
    const id = setInterval(() => setTime(getISTTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="mt-auto max-w-4xl mx-auto w-full px-6 pt-3 pb-4 border-t border-border/30">
      <div className="flex items-center justify-between text-xs text-terminal-dim">
        <span className="font-mono">{time} IST</span>

        <div className="flex items-center gap-4">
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
