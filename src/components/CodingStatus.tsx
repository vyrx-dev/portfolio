import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { emptySubscribe, getClientSnapshot, getServerSnapshot } from "../lib/hooks";

type Project = { name: string; text: string; percent: number };
type Lang = { name: string; percent: number; text: string };

type CodingStatusData = {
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

const ActivityBars = ({ live = true }: { live?: boolean }) => (
  <span className="flex items-end gap-[2px] h-2.5 w-2.5 shrink-0" aria-hidden="true">
    <span
      className={`w-[1.5px] h-full origin-bottom rounded-full ${live ? "bg-terminal animate-eq-1" : "h-[5px] bg-terminal-dim opacity-40"}`}
    />
    <span
      className={`w-[1.5px] h-full origin-bottom rounded-full ${live ? "bg-terminal animate-eq-2" : "h-[9px] bg-terminal-dim opacity-40"}`}
    />
    <span
      className={`w-[1.5px] h-full origin-bottom rounded-full ${live ? "bg-terminal animate-eq-3" : "h-[6px] bg-terminal-dim opacity-40"}`}
    />
  </span>
);

const CodingStatus = () => {
  const [status, setStatus] = useState<CodingStatusData | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/coding-status");
        const data = await res.json();

        if (!res.ok || !data.status) {
          setUnavailable(true);
          setStatus(null);
          return;
        }

        setUnavailable(false);
        setStatus(data.status);
      } catch {
        setUnavailable(true);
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

  if (!status && !unavailable) {
    return <div className="h-[24px] w-[54px]" aria-hidden="true" />;
  }

  if (!status) {
    return (
      <div
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/60 cursor-default"
        aria-label="stats unavailable"
      >
        <ActivityBars live={false} />
        <span>stats</span>
      </div>
    );
  }

  const hasWeekLangs = status.week_languages.length > 0;
  const hasLines = status.week_additions != null && status.week_deletions != null;
  const hasAiLines = (status.ai_additions ?? 0) > 0 || (status.ai_deletions ?? 0) > 0;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150 cursor-pointer"
        aria-label="coding stats"
        title="view coding stats"
      >
        <ActivityBars live={status.is_live} />
        <span>stats</span>
      </button>

      {mounted && open && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm border border-border rounded-sm bg-card shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 space-y-5">
              <div className="flex items-start gap-8">
                <div>
                  <p className="text-[10px] text-terminal-dim">today</p>
                  <p className="text-sm text-foreground mt-0.5">{status.total_today || "0 mins"}</p>
                </div>
                {status.week_total && (
                  <div>
                    <p className="text-[10px] text-terminal-dim">this week</p>
                    <p className="text-sm text-foreground mt-0.5">{status.week_total}</p>
                  </div>
                )}
              </div>

              {hasWeekLangs && (
                <div className="space-y-2">
                  {status.week_languages.map((lang, i) => (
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

              {hasLines && (
                <div className="font-mono text-xs space-y-1">
                  <div className="flex">
                    <span className="text-terminal-dim flex-1">human</span>
                    {hasAiLines && <span className="text-terminal-dim flex-1">ai-assisted</span>}
                  </div>
                  <div className="flex">
                    <div className="flex gap-2.5 flex-1">
                      <span className="text-terminal">+{status.week_additions}</span>
                      <span className="text-terminal-red">−{status.week_deletions}</span>
                    </div>
                    {hasAiLines && (
                      <div className="flex gap-2.5 flex-1">
                        <span className="text-terminal">+{status.ai_additions ?? 0}</span>
                        <span className="text-terminal-red">−{status.ai_deletions ?? 0}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <p className="text-[10px] text-terminal-dim/70 flex items-center gap-1.5 pt-1 border-t border-border/20">
                <span>↻</span>
                <span>based on rolling 7-day activity</span>
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default CodingStatus;
