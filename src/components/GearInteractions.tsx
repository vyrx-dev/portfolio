import { useState, useRef, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GearScreenshot {
  src: string;
  width: number;
  height: number;
}

const GearInteractions = ({ screenshots }: { screenshots: GearScreenshot[] }) => {
  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const screenshot = screenshots[screenshotIdx];
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const prevScreenshot = () => {
    setScreenshotIdx((screenshotIdx - 1 + screenshots.length) % screenshots.length);
  };

  const nextScreenshot = () => {
    setScreenshotIdx((screenshotIdx + 1) % screenshots.length);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prevScreenshot();
    if (e.key === "ArrowRight") nextScreenshot();
  };

  const handleTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    if (Math.abs(dx) <= Math.max(50, Math.abs(touch.clientY - start.y))) return;
    if (dx < 0) nextScreenshot();
    else prevScreenshot();
  };

  return (
    <div
      role="group"
      aria-label="Desktop screenshots"
      onKeyDown={onKeyDown}
      onTouchStart={({ touches }) => {
        touchStart.current = { x: touches[0].clientX, y: touches[0].clientY };
      }}
      onTouchEnd={handleTouchEnd}
    >
      <button
        type="button"
        className="mb-2 block w-full cursor-zoom-in"
        aria-label={`Open setup screenshot ${screenshotIdx + 1}`}
        onClick={() => dialog.current?.showModal()}
      >
        <img {...screenshot} alt="" className="max-h-125 w-full object-contain" />
      </button>
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          onClick={prevScreenshot}
          className="flex items-center gap-1 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>prev</span>
        </button>
        <span aria-live="polite" className="text-sm text-muted-foreground">
          {screenshotIdx + 1} / {screenshots.length}
        </span>
        <button
          onClick={nextScreenshot}
          className="flex items-center gap-1 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <span>next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Desktop preview"
        className="m-auto max-w-[95vw] bg-background backdrop:bg-black/90"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <form method="dialog" className="flex items-center justify-between px-2 text-foreground">
          <button type="button" className="p-2" onClick={prevScreenshot}>
            prev
          </button>
          <button className="p-2">close</button>
          <button type="button" className="p-2" onClick={nextScreenshot}>
            next
          </button>
        </form>
        <img
          {...screenshot}
          alt={`Desktop screenshot ${screenshotIdx + 1}`}
          className="max-h-[85dvh] w-auto object-contain"
        />
      </dialog>
    </div>
  );
};

export default GearInteractions;
