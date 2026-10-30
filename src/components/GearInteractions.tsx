import { useState, useEffect, useCallback, useRef, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Modal from "./Modal";
import Lightbox from "./Lightbox";

interface GearScreenshot {
  src: string;
  width: number;
  height: number;
}

const LAUNCHERS = [
  { name: "Nothing Launcher", image: "/launchers/nothing.png" },
  { name: "Olauncher", image: "/launchers/olauncher.png" },
  { name: "Niagara Launcher", image: "/launchers/niagara.png" },
];

const GearInteractions = ({ screenshots }: { screenshots: GearScreenshot[] }) => {
  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showLaunchers, setShowLaunchers] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const [launcherIdx, setLauncherIdx] = useState(0);
  const touchStartLauncherX = useRef(0);
  const touchEndLauncherX = useRef(0);

  const changeScreenshot = useCallback((newIdx: number) => {
    if (isAnimating || newIdx === screenshotIdx) return;
    setIsAnimating(true);
    setScreenshotIdx(newIdx);
    setTimeout(() => setIsAnimating(false), 300);
  }, [isAnimating, screenshotIdx]);

  const prevScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx - 1 + screenshots.length) % screenshots.length);
  }, [screenshotIdx, screenshots, changeScreenshot]);

  const nextScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx + 1) % screenshots.length);
  }, [screenshotIdx, screenshots, changeScreenshot]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showLaunchers || zoomed) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
      if (e.key === "ArrowLeft") prevScreenshot();
      else if (e.key === "ArrowRight") nextScreenshot();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prevScreenshot, nextScreenshot, showLaunchers, zoomed]);

  useEffect(() => {
    const trigger = document.querySelector<HTMLElement>("[data-launchers]");
    if (!trigger) return;
    const open = () => setShowLaunchers(true);
    trigger.addEventListener("click", open);
    return () => trigger.removeEventListener("click", open);
  }, []);

  const handleTouchStart = (e: TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) { if (diff > 0) nextScreenshot(); else prevScreenshot(); }
  };

  const handleLauncherTouchStart = (e: TouchEvent) => { touchStartLauncherX.current = e.touches[0].clientX; };
  const handleLauncherTouchMove = (e: TouchEvent) => { touchEndLauncherX.current = e.touches[0].clientX; };
  const handleLauncherTouchEnd = () => {
    const diff = touchStartLauncherX.current - touchEndLauncherX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) setLauncherIdx((p) => (p + 1) % LAUNCHERS.length);
      else setLauncherIdx((p) => (p - 1 + LAUNCHERS.length) % LAUNCHERS.length);
    }
  };

  return (
    <>
      <div className="mb-2 overflow-hidden rounded-sm border border-border">
        <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${screenshotIdx * 100}%)` }} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
          {screenshots.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setScreenshotIdx(i); setZoomed(true); }}
              aria-label={`open setup screenshot ${i + 1}`}
              aria-hidden={i === screenshotIdx ? undefined : true}
              tabIndex={i === screenshotIdx ? 0 : -1}
              className="block w-full flex-shrink-0 cursor-zoom-in border-0 bg-transparent p-0"
            >
              <img src={s.src} width={s.width} height={s.height} loading="lazy" decoding="async" alt="" className="block w-full object-contain max-h-[500px]" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mb-2">
        <button onClick={prevScreenshot} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"><ChevronLeft className="w-4 h-4" /><span>prev</span></button>
        <button onClick={nextScreenshot} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"><span>next</span><ChevronRight className="w-4 h-4" /></button>
      </div>
      <div className="flex items-center justify-center gap-2">
        {screenshots.map((_, i) => (
          <button key={i} onClick={() => setScreenshotIdx(i)} aria-label={`screenshot ${i + 1}`} className={`w-2 h-2 rounded-full transition-colors duration-150 ${i === screenshotIdx ? "bg-terminal shadow-[0_0_8px_rgba(var(--terminal),0.5)]" : "bg-border hover:bg-muted-foreground"}`} />
        ))}
      </div>

      <Modal open={showLaunchers} onClose={() => setShowLaunchers(false)} label="launchers">
        <div className="p-4 sm:p-6">
          <p className="text-xs text-terminal mb-4">launchers i use</p>
          <div className="hidden sm:grid sm:grid-cols-3 gap-4">
            {LAUNCHERS.map((l) => (
              <div key={l.name} className="text-center">
                <img src={l.image} alt={l.name} className="w-full rounded-sm border border-border object-contain mb-2 max-h-[70vh]" />
                <p className="text-[10px] text-muted-foreground">{l.name}</p>
              </div>
            ))}
          </div>
          <div className="sm:hidden flex flex-col items-center w-full">
            <div className="w-full mb-3 overflow-hidden">
              <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${launcherIdx * 100}%)` }} onTouchStart={handleLauncherTouchStart} onTouchMove={handleLauncherTouchMove} onTouchEnd={handleLauncherTouchEnd}>
                {LAUNCHERS.map((l) => (
                  <img key={l.name} src={l.image} alt={l.name} className="w-full flex-shrink-0 object-contain max-h-[65vh]" />
                ))}
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mb-3 text-center">{LAUNCHERS[launcherIdx].name}</p>
            <div className="flex items-center justify-center gap-2">
              {LAUNCHERS.map((_, i) => (
                <button key={i} onClick={() => setLauncherIdx(i)} aria-label={`launcher ${i + 1}`} className={`w-2 h-2 rounded-full transition-colors duration-150 ${i === launcherIdx ? "bg-terminal" : "bg-border hover:bg-muted-foreground"}`} />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {zoomed && (
        <Lightbox
          src={screenshots[screenshotIdx].src}
          alt="setup screenshot"
          onClose={() => setZoomed(false)}
          onPrev={() => changeScreenshot((screenshotIdx - 1 + screenshots.length) % screenshots.length)}
          onNext={() => changeScreenshot((screenshotIdx + 1) % screenshots.length)}
        />
      )}
    </>
  );
};

export default GearInteractions;
