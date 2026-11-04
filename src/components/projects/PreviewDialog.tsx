import { useEffect, useRef } from "react";
import type { ProjectView } from "../ProjectsInteractive";

interface PreviewDialogProps {
  preview: ProjectView | null;
  onDismiss: () => void;
  onDialogClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const PreviewDialog = ({
  preview,
  onDismiss,
  onDialogClose,
  onPrev,
  onNext,
}: PreviewDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preview) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (dialog.open) dialog.close();
  }, [preview]);

  useEffect(() => {
    if (!preview) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [preview, onPrev, onNext]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={preview?.name}
      onClose={onDialogClose}
      className="fixed inset-0 z-[300] m-0 h-full max-h-none w-full max-w-none cursor-zoom-out items-center justify-center overflow-hidden border-0 bg-transparent p-6 text-foreground backdrop:bg-background/90 backdrop:backdrop-blur-sm open:flex"
    >
      {preview && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="close"
            onClick={onDismiss}
            className="absolute inset-0 cursor-zoom-out"
          />
          <button
            type="button"
            onClick={onDismiss}
            aria-label="close preview"
            className="absolute top-4 right-4 z-10 cursor-pointer rounded-sm border border-border/60 bg-card/90 px-3 py-1.5 text-xs text-muted-foreground transition-colors duration-150 hover:border-border hover:text-foreground"
          >
            close
          </button>
          {preview.video ? (
            <video
              ref={(element) => {
                // react sets muted as a property, not an attribute the audit sees
                element?.setAttribute("muted", "");
              }}
              src={preview.video}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="relative z-10 max-h-[90vh] max-w-[92vw] rounded-sm border border-border/60 bg-card"
            />
          ) : preview.image ? (
            <img
              src={preview.preview ?? preview.image}
              width={preview.previewWidth}
              height={preview.previewHeight}
              alt={preview.name}
              decoding="async"
              className="relative z-10 max-h-[90vh] max-w-[92vw] rounded-sm border border-border/60 object-contain"
            />
          ) : (
            <div className="relative z-10 text-sm text-terminal-dim">no preview available</div>
          )}
        </>
      )}
    </dialog>
  );
};

export default PreviewDialog;
