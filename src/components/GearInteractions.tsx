import { useState, useEffect, useCallback, useRef, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Lightbox from "./Lightbox";

interface GearScreenshot {
  src: string;
  width: number;
  height: number;
}

const GearInteractions = ({ screenshots }: { screenshots: GearScreenshot[] }) => {
  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const hasMoved = useRef(false);

  const changeScreenshot = useCallback(
    (newIdx: number) => {
      if (isAnimating || newIdx === screenshotIdx) return;
      setIsAnimating(true);
      setScreenshotIdx(newIdx);
      setTimeout(() => setIsAnimating(false), 300);
    },
    [isAnimating, screenshotIdx],
  );

  const prevScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx - 1 + screenshots.length) % screenshots.length);
  }, [screenshotIdx, screenshots, changeScreenshot]);

  const nextScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx + 1) % screenshots.length);
  }, [screenshotIdx, screenshots, changeScreenshot]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (zoomed) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
        return;
      if (e.key === "ArrowLeft") prevScreenshot();
      else if (e.key === "ArrowRight") nextScreenshot();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prevScreenshot, nextScreenshot, zoomed]);

  const handleTouchStart = (e: TouchEvent) => {
    if (zoomed) return;
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
    hasMoved.current = false;
  };
  const handleTouchMove = (e: TouchEvent) => {
    if (zoomed) return;
    touchEndX.current = e.touches[0].clientX;
    if (Math.abs(touchStartX.current - touchEndX.current) > 10) hasMoved.current = true;
  };
  const handleTouchEnd = () => {
    if (zoomed || !hasMoved.current) return;
    hasMoved.current = false;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) <= 50) return;
    if (diff > 0) nextScreenshot();
    else prevScreenshot();
  };

  return (
    <>
      <div className="mb-2 overflow-hidden rounded-sm border border-border">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${screenshotIdx * 100}%)` }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {screenshots.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setScreenshotIdx(i);
                setZoomed(true);
              }}
              aria-label={`open setup screenshot ${i + 1}`}
              aria-hidden={i === screenshotIdx ? undefined : true}
              tabIndex={i === screenshotIdx ? 0 : -1}
              className="block w-full shrink-0 cursor-zoom-in border-0 bg-transparent p-0"
            >
              <img
                src={s.src}
                width={s.width}
                height={s.height}
                loading={i <= 1 ? "eager" : "lazy"}
                fetchPriority={i === screenshotIdx ? "high" : undefined}
                decoding="async"
                alt=""
                className="block max-h-125 w-full object-contain"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          onClick={prevScreenshot}
          className="flex items-center gap-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>prev</span>
        </button>
        <button
          onClick={nextScreenshot}
          className="flex items-center gap-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <span>next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center justify-center gap-2">
        {screenshots.map((_, i) => (
          <button
            key={i}
            onClick={() => setScreenshotIdx(i)}
            aria-label={`screenshot ${i + 1}`}
            className={`relative h-2 w-2 rounded-full transition-colors duration-150 before:absolute before:-inset-2 before:content-[''] ${i === screenshotIdx ? "bg-terminal shadow-[0_0_8px_rgba(var(--terminal),0.5)]" : "bg-border hover:bg-muted-foreground"}`}
          />
        ))}
      </div>

      {zoomed && (
        <Lightbox
          src={screenshots[screenshotIdx].src}
          alt="setup screenshot"
          onClose={() => setZoomed(false)}
          onPrev={() =>
            changeScreenshot((screenshotIdx - 1 + screenshots.length) % screenshots.length)
          }
          onNext={() => changeScreenshot((screenshotIdx + 1) % screenshots.length)}
        />
      )}
    </>
  );
};

export default GearInteractions;
