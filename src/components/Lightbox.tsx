import { useEffect, useEffectEvent, useRef, useState, type TouchEvent } from "react";
import { X } from "lucide-react";
import { useDialog } from "../lib/useDialog";

const Lightbox = ({
  src,
  alt = "",
  onClose,
  onPrev,
  onNext,
}: {
  src: string;
  alt?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) => {
  const [portrait, setPortrait] = useState(true);
  const imageRef = useRef<HTMLImageElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const panelRef = useDialog(true, onClose);
  const goPrev = useEffectEvent(() => onPrev?.());
  const goNext = useEffectEvent(() => onNext?.());

  // Load is not a user interaction, so the sizing probe listens imperatively.
  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    const measure = () => setPortrait(image.naturalHeight >= image.naturalWidth);
    measure();
    image.addEventListener("load", measure);
    return () => image.removeEventListener("load", measure);
  }, [src]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    if (deltaX < 0) onNext?.();
    else onPrev?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-background/90 p-4 backdrop-blur-sm focus:outline-none"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="close"
        onClick={onClose}
        className="absolute inset-0 cursor-zoom-out"
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute top-4 right-4 z-10 rounded-md border border-border p-1.5 text-muted-foreground transition-colors duration-150 hover:text-terminal"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        className={`relative rounded-md border border-border object-contain ${
          portrait ? "h-[88dvh] w-auto max-w-[94vw]" : "h-auto max-h-[88dvh] w-[92vw]"
        }`}
      />
    </div>
  );
};

export default Lightbox;
