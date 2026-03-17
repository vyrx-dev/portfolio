import { useState, useEffect } from "react";
import { X } from "lucide-react";

const BINDS = [
  { key: "h", label: "home", href: "/" },
  { key: "g", label: "github", href: "https://github.com/vyrx-dev" },
  { key: "x", label: "x / twitter", href: "https://x.com/amitwt" },
  { key: "l", label: "linkedin", href: "https://linkedin.com/in/vyrx" },
  { key: "m", label: "email", href: "mailto:theamit.969@gmail.com" },
  { key: "r", label: "resume", href: "/resume.pdf" },
  { key: "c", label: "cal.com", href: "https://cal.com/amitwt" },
];

const KeybindOverlay = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.ctrlKey || e.metaKey) return;

      if (e.key === "Escape" && open) { setOpen(false); return; }

      if (e.key === "?") {
        e.preventDefault();
        setOpen((p) => !p);
        return;
      }

      if (open) return;

      if (e.key === "h") { e.preventDefault(); window.location.href = "/"; return; }

      const bind = BINDS.find((b) => b.key === e.key && b.href);
      if (!bind?.href) return;

      if (bind.href.startsWith("mailto:")) {
        window.location.href = bind.href;
      } else {
        window.open(bind.href, "_blank");
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/85 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm border border-border rounded-sm bg-card p-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <X className="w-4 h-4" />
        </button>

        <span className="text-sm text-foreground font-medium mb-4 block">keybinds</span>

        <div className="space-y-1.5">
          {BINDS.map((b) => (
            <div key={b.key} className="flex items-center gap-3 py-1">
              <kbd className="px-1.5 py-0.5 border border-border rounded text-[11px] text-terminal-yellow w-6 text-center font-mono">
                {b.key}
              </kbd>
              <span className="text-xs text-muted-foreground">{b.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-border">
          <p className="text-[10px] text-muted-foreground">
            press <kbd className="px-1 border border-border rounded text-[10px]">?</kbd> to toggle
            {" "}&middot;{" "}
            <kbd className="px-1 border border-border rounded text-[10px]">esc</kbd> to close
          </p>
        </div>
      </div>
    </div>
  );
};

export default KeybindOverlay;
