import { useCallback, useEffect, useRef, useState } from "react";
import { galleryNavigation } from "../lib/galleryNavigation";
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
  const gallery = useRef<HTMLDivElement>(null);
  const move = useCallback(
    (step: number) => {
      setScreenshotIdx((index) => (index + step + screenshots.length) % screenshots.length);
    },
    [screenshots.length],
  );
  useEffect(() => galleryNavigation(gallery.current!, move, { pageKeys: true }), [move]);

  return (
    <div
      ref={gallery}
      role="group"
      aria-label="Desktop screenshots"
      aria-keyshortcuts="ArrowLeft ArrowRight"
      style={{ touchAction: "pan-y pinch-zoom" }}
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
          onClick={() => move(-1)}
          className="flex items-center gap-1 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>prev</span>
        </button>
        <span aria-live="polite" className="text-sm text-muted-foreground">
          {screenshotIdx + 1} / {screenshots.length}
        </span>
        <button
          onClick={() => move(1)}
          className="flex items-center gap-1 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-terminal"
        >
          <span>next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label="Desktop preview"
        style={{ touchAction: "pan-y pinch-zoom" }}
        className="m-auto max-w-[94vw] bg-transparent backdrop:bg-black/90"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <form method="dialog">
          <button className="sr-only">Close preview</button>
        </form>
        <img
          {...screenshot}
          alt={`Desktop screenshot ${screenshotIdx + 1}`}
          className="max-h-[90dvh] w-auto max-w-[94vw] object-contain"
        />
      </dialog>
    </div>
  );
};

export default GearInteractions;
