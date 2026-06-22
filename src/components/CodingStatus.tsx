import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type CodingStatus = {
  is_live: boolean;
  total_today: string;
  project: string | null;
  language: string | null;
};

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

  // hide completely when API isn't configured
  if (!status && !error) return null;

  // show error state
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

  const modalContent = open ? (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xs border border-border rounded-sm bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 space-y-4">
          <div>
            <p className="text-[10px] text-terminal-dim mb-1">$ cat status</p>
            <div className="flex items-center gap-2">
              <div className="relative flex items-center justify-center w-2 h-2">
                {status!.is_live && (
                  <span className="absolute inline-flex w-full h-full rounded-full bg-terminal opacity-40 animate-pulse" />
                )}
                <span
                  className={`relative inline-flex w-[6px] h-[6px] rounded-full ${
                    status!.is_live ? "bg-terminal" : "bg-muted-foreground/50"
                  }`}
                />
              </div>
              <span className="text-sm font-medium text-foreground">
                {status!.is_live ? "online — coding" : "offline"}
              </span>
            </div>
          </div>

          {status!.is_live && status!.project && (
            <div>
              <p className="text-[10px] text-terminal-dim mb-1">project</p>
              <div className="flex items-center gap-1.5 text-sm text-foreground">
                <span className="text-terminal">▸</span>
                <span>{status!.project}</span>
              </div>
            </div>
          )}

          {status!.is_live && status!.language && (
            <div>
              <p className="text-[10px] text-terminal-dim mb-1">language</p>
              <p className="text-sm text-foreground">{status!.language}</p>
            </div>
          )}

          <div>
            <p className="text-[10px] text-terminal-dim mb-1">coded today</p>
            <p className="text-sm text-foreground">{status!.total_today || "0 mins"}</p>
          </div>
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
          {status!.is_live && (
            <span className="absolute inline-flex w-full h-full rounded-full bg-terminal opacity-40 animate-pulse" />
          )}
          <span
            className={`relative inline-flex w-[4px] h-[4px] rounded-full ${
              status!.is_live ? "bg-terminal" : "bg-muted-foreground/50"
            }`}
          />
        </div>
        <span>{status!.is_live ? "online" : "offline"}</span>
      </button>

      {mounted && modalContent && createPortal(modalContent, document.body)}
    </>
  );
};

export default CodingStatus;
