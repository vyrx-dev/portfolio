import type { CSSProperties } from "react";
import type { ProjectView } from "../ProjectsInteractive";
import { CARD_H, CARD_W } from "./wheelGeometry";

// The resting placement of a card, mirrored from place() in useWheelNavigation.ts. It is
// only the first paint: place() overwrites these values once the spring loop owns the cards.
export interface WheelPlacement {
  visible: boolean;
  transform?: string;
  zIndex?: number;
  filter?: string;
  shadeOpacity: string;
}

interface WheelProjectCardProps {
  project: ProjectView;
  projectIndex: number;
  active: boolean;
  distance: number;
  hydrated: boolean;
  placement: WheelPlacement;
  onClick: () => void;
  registerButton: (element: HTMLButtonElement | null) => void;
  registerShade: (element: HTMLSpanElement | null) => void;
}

const WheelProjectCard = ({
  project,
  projectIndex,
  active,
  distance,
  hydrated,
  placement,
  onClick,
  registerButton,
  registerShade,
}: WheelProjectCardProps) => {
  const showImage = (project.thumb || project.image) && distance <= 4;
  const renderImage = showImage && (hydrated || distance <= 2);

  const style: CSSProperties = {
    width: CARD_W,
    height: CARD_H,
    visibility: placement.visible ? "visible" : "hidden",
    transform: placement.transform,
    zIndex: placement.zIndex,
    filter: placement.filter,
  };

  return (
    <button
      ref={registerButton}
      type="button"
      id={`project-option-${projectIndex}`}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onClick={onClick}
      style={style}
      className={`absolute top-0 left-0 cursor-pointer overflow-hidden rounded-sm border bg-card text-left will-change-transform ${
        active
          ? "border-foreground/25 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.9)]"
          : "border-border/60 hover:border-border"
      }`}
    >
      {renderImage ? (
        <img
          src={project.thumb ?? project.image}
          alt={project.name}
          width={project.thumbWidth ?? CARD_W}
          height={project.thumbHeight ?? CARD_H}
          loading={hydrated ? "eager" : "lazy"}
          fetchPriority={active ? "high" : undefined}
          // the inline above-fold script flips loading/fetchpriority before React hydrates
          suppressHydrationWarning
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-[11px] text-terminal-dim">
          {project.tech.join(" · ")}
        </span>
      )}
      <span
        className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/40 to-transparent px-3 pt-6 pb-2 text-[10px] font-medium tracking-wide text-white/90 transition-opacity duration-300 ${
          active ? "opacity-0" : "opacity-100"
        }`}
      >
        {project.name}
      </span>
      <span
        ref={registerShade}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-background"
        style={{ opacity: placement.shadeOpacity }}
      />
    </button>
  );
};

export default WheelProjectCard;
