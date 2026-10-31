import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { emptySubscribe, getClientSnapshot, getServerSnapshot } from "../lib/hooks";
import { useDialog } from "./Modal";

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
  <span className="flex h-2.5 w-2.5 shrink-0 items-end gap-[2px]" aria-hidden="true">
    <span
      className={`animate-eq-1 h-full w-[1.5px] origin-bottom rounded-full bg-terminal ${live ? "" : "opacity-75"}`}
    />
    <span
      className={`animate-eq-2 h-full w-[1.5px] origin-bottom rounded-full bg-terminal ${live ? "" : "opacity-75"}`}
    />
    <span
      className={`animate-eq-3 h-full w-[1.5px] origin-bottom rounded-full bg-terminal ${live ? "" : "opacity-75"}`}
    />
  </span>
);

const CodingStatus = () => {
  const [status, setStatus] = useState<CodingStatusData | null>(null);
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const panelRef = useDialog(open, () => setOpen(false));

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/coding-status");
        const data = await res.json();

        if (res.ok && data.status) {
          setStatus(data.status);
        }
      } catch {
        // silent fallback
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 120_000);
    return () => clearInterval(interval);
  }, []);

  const hasWeekLangs = (status?.week_languages.length ?? 0) > 0;
  const hasLines = status?.week_additions != null && status?.week_deletions != null;
  const hasAiLines = (status?.ai_additions ?? 0) > 0 || (status?.ai_deletions ?? 0) > 0;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors duration-150 hover:text-terminal"
        aria-label="coding stats"
        title="view coding stats"
      >
        <ActivityBars live={status?.is_live ?? true} />
        <span>stats</span>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="coding stats"
            onClick={() => setOpen(false)}
          >
            <div
              ref={panelRef}
              tabIndex={-1}
              className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-sm border border-border bg-card shadow-lg focus:outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5 p-5">
                {status ? (
                  <>
                    <div className="flex items-start gap-8">
                      <div>
                        <p className="text-[10px] text-terminal-dim">today</p>
                        <p className="mt-0.5 text-sm text-foreground">
                          {status.total_today || "0 mins"}
                        </p>
                      </div>
                      {status.week_total && (
                        <div>
                          <p className="text-[10px] text-terminal-dim">this week</p>
                          <p className="mt-0.5 text-sm text-foreground">{status.week_total}</p>
                        </div>
                      )}
                    </div>

                    {hasWeekLangs && (
                      <div className="space-y-2">
                        {status.week_languages.map((lang, i) => (
                          <div key={lang.name} className="flex items-center gap-2">
                            <span className="w-[72px] shrink-0 truncate text-[11px] text-muted-foreground">
                              {lang.name}
                            </span>
                            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-border">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${lang.percent}%`,
                                  backgroundColor: BAR_COLORS[i],
                                }}
                              />
                            </div>
                            <span className="w-7 shrink-0 text-right text-[10px] text-terminal-dim">
                              {lang.percent}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {hasLines && (
                      <div className="space-y-1 font-mono text-xs">
                        <div className="flex">
                          <span className="flex-1 text-terminal-dim">human</span>
                          {hasAiLines && (
                            <span className="flex-1 text-terminal-dim">ai-assisted</span>
                          )}
                        </div>
                        <div className="flex">
                          <div className="flex flex-1 gap-2.5">
                            <span className="text-terminal">+{status.week_additions}</span>
                            <span className="text-terminal-red">−{status.week_deletions}</span>
                          </div>
                          {hasAiLines && (
                            <div className="flex flex-1 gap-2.5">
                              <span className="text-terminal">+{status.ai_additions ?? 0}</span>
                              <span className="text-terminal-red">−{status.ai_deletions ?? 0}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <p className="flex items-center gap-1.5 border-t border-border/20 pt-1 text-[10px] text-terminal-dim/70">
                      <span>↻</span>
                      <span>based on rolling 7-day activity</span>
                    </p>
                  </>
                ) : (
                  <div className="space-y-2 py-6 text-center text-xs text-muted-foreground">
                    <p>live wakatime stats connecting...</p>
                    <p className="text-[10px] text-terminal-dim">
                      configure WAKATIME_API_KEY in vercel dashboard
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default CodingStatus;
