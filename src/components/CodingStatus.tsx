import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Project = { name: string; text: string; percent: number };
type Lang = { name: string; percent: number; text: string };

type CodingStatus = {
  is_live: boolean;
  total_today: string;
  today_projects: Project[];
  week_total: string | null;
  week_languages: Lang[];
  week_additions: number | null;
  week_deletions: number | null;
  ai_additions: number | null;
  ai_deletions: number | null;
};

const BAR_COLORS = [
  "var(--color-terminal)",
  "var(--color-terminal-aqua)",
  "var(--color-terminal-yellow)",
  "var(--color-terminal-orange)",
  "var(--color-terminal-purple)",
];

const CodingStatus = () => {
  const [status, setStatus] = useState<CodingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/coding-status");
        const data = await res.json();

        if (!res.ok || !data.status) {
          setError(data.error || `error ${res.status}`);
          setStatus(null);
          return;
        }

        setError(null);
        setStatus(data.status);
      } catch {
        setError("network error");
        setStatus(null);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 120_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  if (!status && !error) return null;

  if (error) {
    return (
      <div
        className="flex items-center justify-center gap-2 px-3 h-[26px] text-[11px] font-medium tracking-wide border border-terminal-red/20 rounded-[3px] text-terminal-red/60 bg-card/50 shadow-sm cursor-default"
        title={error}
      >
        <span className="inline-flex w-[4px] h-[4px] rounded-full bg-terminal-red/50" />
        <span>{error}</span>
      </div>
    );
  }

  const s = status!;
  const hasWeekLangs = s.week_languages.length > 0;
  const hasLines = s.week_additions != null && s.week_deletions != null;
  const hasAiLines = (s.ai_additions ?? 0) > 0 || (s.ai_deletions ?? 0) > 0;

  const modalContent = open ? (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm border border-border rounded-sm bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 space-y-5">

          {/* today + this week — side by side */}
          <div className="flex items-start gap-8">
            <div>
              <p className="text-[10px] text-terminal-dim">today</p>
              <p className="text-sm text-foreground mt-0.5">{s.total_today || "0 mins"}</p>
            </div>
            {s.week_total && (
              <div>
                <p className="text-[10px] text-terminal-dim">this week</p>
                <p className="text-sm text-foreground mt-0.5">{s.week_total}</p>
              </div>
            )}
          </div>

          {/* language bars */}
          {hasWeekLangs && (
            <div className="space-y-2">
              {s.week_languages.map((lang, i) => (
                <div key={lang.name} className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground w-[72px] shrink-0 truncate">
                    {lang.name}
                  </span>
                  <div className="flex-1 h-[2px] bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${lang.percent}%`, backgroundColor: BAR_COLORS[i] }}
                    />
                  </div>
                  <span className="text-[10px] text-terminal-dim w-7 text-right shrink-0">
                    {lang.percent}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* lines written */}
          {hasLines && (
            <div className="font-mono text-xs space-y-1">
              <div className="flex">
                <span className="text-terminal-dim flex-1">human</span>
                {hasAiLines && <span className="text-terminal-dim flex-1">ai-assisted</span>}
              </div>
              <div className="flex">
                <div className="flex gap-2.5 flex-1">
                  <span className="text-terminal">+{s.week_additions}</span>
                  <span className="text-terminal-red">−{s.week_deletions}</span>
                </div>
                {hasAiLines && (
                  <div className="flex gap-2.5 flex-1">
                    <span className="text-terminal">+{s.ai_additions ?? 0}</span>
                    <span className="text-terminal-red">−{s.ai_deletions ?? 0}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* footer */}
          <p className="text-[10px] text-terminal-dim/70 flex items-center gap-1.5 pt-1 border-t border-border/20">
            <span>↻</span>
            <span>based on rolling 7-day activity</span>
          </p>

        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-2 px-3 h-[26px] text-[11px] font-medium tracking-wide border border-border rounded-[3px] text-foreground/80 bg-card/50 shadow-sm cursor-pointer hover:border-terminal/30 transition-colors duration-150"
      >
        <div className="relative flex items-center justify-center w-1.5 h-1.5">
          {s.is_live && (
            <span className="absolute inline-flex w-full h-full rounded-full bg-terminal opacity-40 animate-pulse" />
          )}
          <span
            className={`relative inline-flex w-[4px] h-[4px] rounded-full ${
              s.is_live ? "bg-terminal" : "bg-muted-foreground/50"
            }`}
          />
        </div>
        <span>{s.is_live ? "online" : "offline"}</span>
      </button>

      {mounted && modalContent && createPortal(modalContent, document.body)}
    </>
  );
};

export default CodingStatus;
