import { useEffect, useEffectEvent, useState } from "react";
import { X } from "lucide-react";
import { useDialog } from "./Modal";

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
  const panelRef = useDialog(true, onClose);
  const goPrev = useEffectEvent(() => onPrev?.());
  const goNext = useEffectEvent(() => onNext?.());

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
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-background/90 p-4 backdrop-blur-sm focus:outline-none"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute top-4 right-4 rounded-md border border-border p-1.5 text-muted-foreground transition-colors duration-150 hover:text-terminal"
      >
        <X className="h-5 w-5" />
      </button>
      <img
        src={src}
        alt={alt}
        onLoad={(e) => setPortrait(e.currentTarget.naturalHeight >= e.currentTarget.naturalWidth)}
        onClick={(e) => e.stopPropagation()}
        className={`rounded-md border border-border object-contain ${
          portrait ? "h-[88dvh] w-auto max-w-[94vw]" : "h-auto max-h-[88dvh] w-[92vw]"
        }`}
      />
    </div>
  );
};

export default Lightbox;
