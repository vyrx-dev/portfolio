import type { ReactNode } from "react";
import { useDialog } from "../lib/useDialog";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
}

export default function Modal({ open, onClose, children, label }: ModalProps) {
  const panelRef = useDialog(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <button
        type="button"
        tabIndex={-1}
        aria-label="close"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-sm border border-border bg-card focus:outline-none"
      >
        {children}
      </div>
    </div>
  );
}
