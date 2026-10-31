import type { ProjectView } from "../ProjectsInteractive";
import { CARD_H, CARD_W } from "./wheelGeometry";

interface WheelProjectCardProps {
  project: ProjectView;
  projectIndex: number;
  active: boolean;
  distance: number;
  hydrated: boolean;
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
  onClick,
  registerButton,
  registerShade,
}: WheelProjectCardProps) => {
  const showImage = (project.thumb || project.image) && distance <= 4;
  const renderImage = showImage && (hydrated || distance === 0);

  return (
    <button
      ref={registerButton}
      type="button"
      id={`project-option-${projectIndex}`}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onClick={onClick}
      style={{ width: CARD_W, height: CARD_H, visibility: "hidden" }}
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
          loading="eager"
          fetchPriority={active ? "high" : undefined}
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
        style={{ opacity: active ? 0 : 1 }}
      />
    </button>
  );
};

export default WheelProjectCard;
