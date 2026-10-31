import { useEffect, useState } from "react";
import { X } from "lucide-react";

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
      className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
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
          portrait ? "h-[88vh] w-auto max-w-[94vw]" : "h-auto max-h-[88vh] w-[92vw]"
        }`}
      />
    </div>
  );
};

export default Lightbox;
