import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import CurrentlyPlaying from "./CurrentlyPlaying";

const Footer = () => {
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    const isFirstVisit = !sessionStorage.getItem("vyrx_visited");
    if (isFirstVisit) sessionStorage.setItem("vyrx_visited", "1");

    fetch("/api/visitor-count", { method: isFirstVisit ? "POST" : "GET" })
      .then((r) => r.json())
      .then((d) => d.count != null && setVisitors(d.count))
      .catch(() => {});
  }, []);

  return (
    <footer className="mt-auto max-w-4xl mx-auto w-full px-6 pt-3 pb-4 border-t border-border/30">
      <div className="flex items-center text-xs text-terminal-dim">
        <span className="flex-shrink-0">vyrx &copy; {new Date().getFullYear()}</span>

        {visitors !== null && (
          <span className="flex items-center gap-1 flex-shrink-0 ml-2 sm:ml-3 text-muted-foreground">
            <ArrowUp className="w-3 h-3" />
            {visitors.toLocaleString()}
          </span>
        )}

        <div className="flex-1 flex justify-end sm:justify-center ml-4 sm:ml-0">
          <CurrentlyPlaying />
        </div>

        <span className="hidden sm:flex items-center gap-1 flex-shrink-0 ml-4 text-muted-foreground">
          <kbd className="px-1 py-0.5 border border-border rounded text-[10px]">?</kbd>
          <span className="text-[10px]">keybinds</span>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
