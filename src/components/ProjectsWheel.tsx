import { useEffect, useMemo, useRef, useState } from "react";
import type { FilterId, ProjectView } from "./ProjectsInteractive";
import { useHydrated } from "../lib/useHydrated";
import PreviewDialog from "./projects/PreviewDialog";
import ProjectDetails from "./projects/ProjectDetails";
import WheelProjectCard from "./projects/WheelProjectCard";
import type { WheelPlacement } from "./projects/WheelProjectCard";
import useWheelNavigation from "./projects/useWheelNavigation";
import {
  ARC_REACH,
  ARC_RADIUS,
  ARC_SMALL,
  ARC_STEP,
  ARC_TILT,
  CARD_H,
  CARD_W,
  offOf,
  wrap,
} from "./projects/wheelGeometry";

interface ProjectsWheelProps {
  projects: ProjectView[];
}

// same vertical anchor place() uses for the apex card
const STAGE_TOP = 165;

// Mirrors place() at rest so the server HTML already paints the arc. place() centres cards
// on stage.clientWidth / 2; 50cqw resolves to that same width (the stage is a size container),
// so hydration rewrites identical pixels instead of snapping the arc into place.
const placementFor = (off: number): WheelPlacement => {
  const far = Math.abs(off) * ARC_STEP;
  const near = Math.max(0, Math.min(1, 1 - Math.abs(off)));
  const shadeOpacity = Math.max(0, 1 - (0.32 + 0.42 * (1 - far / ARC_REACH) + 0.26 * near)).toFixed(
    3,
  );

  if (far > ARC_REACH) return { visible: false, shadeOpacity };

  const a = off * ARC_STEP;
  const x = ARC_RADIUS * Math.sin(a) - CARD_W / 2;
  const y = STAGE_TOP + ARC_RADIUS * (1 - Math.cos(a)) - CARD_H / 2;
  const scale = ARC_SMALL + (1.2 - ARC_SMALL) * near;
  const blur = Math.min(2.5, far * far * 3);

  return {
    visible: true,
    transform: `translate(calc(50cqw ${x < 0 ? "-" : "+"} ${Math.abs(x).toFixed(1)}px), ${y.toFixed(1)}px) rotate(${(a * ARC_TILT).toFixed(4)}rad) scale(${scale.toFixed(4)})`,
    zIndex: 100 - Math.round(Math.abs(off) * 8),
    filter: blur < 0.05 ? undefined : `blur(${blur.toFixed(2)}px)`,
    shadeOpacity,
  };
};

const ProjectsWheel = ({ projects }: ProjectsWheelProps) => {
  const hydrated = useHydrated();
  const [filter, setFilter] = useState<FilterId>("all");
  const [preview, setPreview] = useState<ProjectView | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const shadeRefs = useRef<Map<string, HTMLSpanElement>>(new Map());

  const visibleProjects = useMemo(
    () =>
      filter === "all" ? projects : projects.filter((project) => project.tags.includes(filter)),
    [projects, filter],
  );

  const count = visibleProjects.length;

  const {
    activeIndex,
    move,
    resetWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onStageKeyDown,
    onCardClick,
  } = useWheelNavigation({
    projects: visibleProjects,
    stageRef,
    buttonRefs,
    shadeRefs,
    previewOpen: preview !== null,
    onActivate: setPreview,
  });

  const selected = visibleProjects[activeIndex];

  useEffect(() => {
    const onFilter = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setFilter(detail === "apps" || detail === "tui" ? detail : "all");
      resetWheel();
    };
    window.addEventListener("vyrx:project-filter", onFilter);
    return () => window.removeEventListener("vyrx:project-filter", onFilter);
  }, [resetWheel]);

  const dismissPreview = () => setPreview(null);

  const shiftPreview = (direction: number) => {
    move(direction);
    setPreview(visibleProjects[wrap(activeIndex + direction, count)]);
  };

  const closePreview = () => {
    setPreview(null);
    requestAnimationFrame(() => stageRef.current?.focus());
  };

  if (!selected) {
    return (
      <div className="hidden h-125 items-center justify-center text-xs text-terminal-dim lg:flex">
        no projects in this filter
      </div>
    );
  }

  return (
    <div className="hidden lg:block">
      <div className="relative">
        <div
          ref={stageRef}
          role="listbox"
          aria-label="project index"
          aria-activedescendant={`project-option-${activeIndex}`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onStageKeyDown}
          className="[container-type:inline-size] relative h-125 cursor-grab touch-none overflow-hidden select-none focus:outline-none active:cursor-grabbing"
        >
          {visibleProjects.map((project, projectIndex) => {
            const distance = Math.min(
              Math.abs(projectIndex - activeIndex),
              count - Math.abs(projectIndex - activeIndex),
            );
            return (
              <WheelProjectCard
                key={project.name}
                project={project}
                projectIndex={projectIndex}
                active={projectIndex === activeIndex}
                distance={distance}
                hydrated={hydrated}
                placement={placementFor(offOf(projectIndex, 0, count))}
                onClick={() => onCardClick(projectIndex)}
                registerButton={(element) => {
                  if (element) buttonRefs.current.set(project.name, element);
                  else buttonRefs.current.delete(project.name);
                }}
                registerShade={(element) => {
                  if (element) shadeRefs.current.set(project.name, element);
                  else shadeRefs.current.delete(project.name);
                }}
              />
            );
          })}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-5 z-[210] text-[11px] font-medium tracking-[0.2em] text-terminal-dim tabular-nums"
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[200] w-20 bg-linear-to-r from-background to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-[200] w-20 bg-linear-to-l from-background to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[200] h-24 bg-linear-to-t from-background to-transparent"
          />
        </div>
      </div>

      <ProjectDetails project={selected} />

      <PreviewDialog
        preview={preview}
        onDismiss={dismissPreview}
        onDialogClose={closePreview}
        onPrev={() => shiftPreview(-1)}
        onNext={() => shiftPreview(1)}
      />
    </div>
  );
};

export default ProjectsWheel;
