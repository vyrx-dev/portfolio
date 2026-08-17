import { useEffect, useState } from "react";
import { X } from "lucide-react";

// Scaled to the viewport by height for portrait images and by width for
// landscape ones, so it always opens large regardless of source resolution.
// Closes on backdrop click or Escape.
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && onPrev) onPrev();
      else if (e.key === "ArrowRight" && onNext) onNext();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-sm p-4 cursor-zoom-out"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute top-4 right-4 rounded-md border border-border p-1.5 text-muted-foreground hover:text-terminal transition-colors duration-150"
      >
        <X className="w-5 h-5" />
      </button>
      <img
        src={src}
        alt={alt}
        onLoad={(e) =>
          setPortrait(e.currentTarget.naturalHeight >= e.currentTarget.naturalWidth)
        }
        onClick={(e) => e.stopPropagation()}
        className={`rounded-md border border-border object-contain ${
          portrait
            ? "h-[88vh] w-auto max-w-[94vw]"
            : "w-[92vw] h-auto max-h-[88vh]"
        }`}
      />
    </div>
  );
};

export default Lightbox;
