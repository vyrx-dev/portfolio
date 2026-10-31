import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { FilterId, ProjectView } from "./ProjectsInteractive";
import { emptySubscribe, getClientSnapshot, getServerSnapshot } from "../lib/hooks";

interface ProjectsWheelProps {
  projects: ProjectView[];
}

const CARD_W = 460;
const CARD_H = 259;
const ARC_RADIUS = 1000;
const ARC_STEP = 0.3;
const ARC_TILT = 0.5;
const ARC_SMALL = 0.64;
const ARC_REACH = 1.0;
const SPRING_RESPONSE = 0.34;
const DRAG_STEP = 240;

// shortest signed offset, so the arc wraps cleanly at the ends
const offOf = (k: number, p: number, count: number) => {
  let off = (k - p) % count;
  if (off > count / 2) off -= count;
  if (off < -count / 2) off += count;
  return off;
};

const wrap = (value: number, count: number) => ((Math.round(value) % count) + count) % count;

const ProjectsWheel = ({ projects }: ProjectsWheelProps) => {
  const hydrated = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [filter, setFilter] = useState<FilterId>("all");
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState<ProjectView | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const shadesRef = useRef<Map<string, HTMLSpanElement>>(new Map());
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<{
    id: number;
    startX: number;
    from: number;
    moved: boolean;
    lastX: number;
    lastAt: number;
    v: number;
  } | null>(null);
  const movedRef = useRef(false);

  const visibleProjects = useMemo(
    () =>
      filter === "all" ? projects : projects.filter((project) => project.tags.includes(filter)),
    [projects, filter],
  );

  const count = visibleProjects.length;
  const activeIndex = Math.min(index, Math.max(0, count - 1));
  const selected = visibleProjects[activeIndex];

  const place = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cx = stage.clientWidth / 2;
    const cy = 165;
    const smear = Math.min(4, Math.abs(velRef.current) * 0.5);

    visibleProjects.forEach((project, k) => {
      const button = buttonsRef.current.get(project.name);
      const shade = shadesRef.current.get(project.name);
      if (!button || !shade) return;

      const off = offOf(k, posRef.current, count);
      const far = Math.abs(off) * ARC_STEP;
      if (far > ARC_REACH) {
        button.style.visibility = "hidden";
        return;
      }

      const a = off * ARC_STEP;
      const x = cx + ARC_RADIUS * Math.sin(a);
      const y = cy + ARC_RADIUS * (1 - Math.cos(a));
      const near = Math.max(0, Math.min(1, 1 - Math.abs(off)));
      const scale = ARC_SMALL + (1.2 - ARC_SMALL) * near;

      button.style.visibility = "visible";
      button.style.transform = `translate(${(x - CARD_W / 2).toFixed(1)}px, ${(y - CARD_H / 2).toFixed(1)}px) rotate(${(a * ARC_TILT).toFixed(4)}rad) scale(${scale.toFixed(4)})`;
      button.style.zIndex = String(100 - Math.round(Math.abs(off) * 8));
      shade.style.opacity = Math.max(
        0,
        1 - (0.32 + 0.42 * (1 - far / ARC_REACH) + 0.26 * near),
      ).toFixed(3);
      const dof = Math.min(2.5, far * far * 3);
      const blur = dof + smear;
      button.style.filter = blur < 0.05 ? "" : `blur(${blur.toFixed(2)}px)`;
    });
  }, [visibleProjects, count]);

  const kick = useCallback(() => {
    if (rafRef.current !== undefined) return;
    const w = (Math.PI * 2) / SPRING_RESPONSE;
    let last = 0;

    const frame = (now: number) => {
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const p = posRef.current;
      const t = targetRef.current;
      velRef.current += (w * w * (t - p) - 2 * w * velRef.current) * dt;
      posRef.current += velRef.current * dt;

      if (Math.abs(t - posRef.current) < 0.002 && Math.abs(velRef.current) < 0.01) {
        posRef.current = t;
        velRef.current = 0;
      }

      place();

      if (posRef.current !== t) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        last = 0;
        rafRef.current = undefined;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [place]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => place());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [place]);

  useEffect(() => {
    place();
  }, [place]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preview) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (dialog.open) dialog.close();
  }, [preview]);

  const resetWheel = useCallback(() => {
    setIndex(0);
    posRef.current = 0;
    targetRef.current = 0;
    velRef.current = 0;
    if (rafRef.current !== undefined) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
    place();
  }, [place]);

  useEffect(() => {
    const onFilter = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setFilter(detail === "apps" || detail === "tui" ? detail : "all");
      resetWheel();
    };
    window.addEventListener("vyrx:project-filter", onFilter);
    return () => window.removeEventListener("vyrx:project-filter", onFilter);
  }, [resetWheel]);

  const move = useCallback(
    (direction: number) => {
      const length = visibleProjects.length;
      if (!length) return;
      const next = Math.round(targetRef.current) + direction;
      targetRef.current = next;
      setIndex(wrap(next, length));
      kick();
    },
    [visibleProjects.length, kick],
  );

  const jumpTo = useCallback(
    (k: number) => {
      const length = visibleProjects.length;
      if (!length) return;
      targetRef.current =
        Math.round(targetRef.current) + offOf(k, Math.round(targetRef.current), length);
      setIndex(k);
      kick();
    },
    [visibleProjects.length, kick],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // Let arrow keys drive the wheel without requiring a focus click first.
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      if (preview || !window.matchMedia("(min-width: 1024px)").matches) return;
      if (stage.contains(event.target as Node)) return;

      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;

      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 120 || rect.top > window.innerHeight - 120) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [move, preview]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let accumulated = 0;
    let lastTime = 0;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 400 : 1;
      const delta =
        (Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX) * unit;
      if (event.timeStamp - lastTime > 200) accumulated = 0;
      lastTime = event.timeStamp;
      accumulated += delta;
      const steps = Math.trunc(accumulated / 20);
      if (!steps) return;
      accumulated = 0;
      move(steps > 0 ? 1 : -1);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [move]);

  const selectProject = (projectIndex: number) => {
    jumpTo(projectIndex);
    stageRef.current?.focus();
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      from: posRef.current,
      moved: false,
      lastX: event.clientX,
      lastAt: performance.now(),
      v: 0,
    };
    movedRef.current = false;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      movedRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (rafRef.current !== undefined) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = undefined;
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastAt);
    drag.v = 0.7 * drag.v + 0.3 * ((event.clientX - drag.lastX) / dt) * 1000;
    drag.lastX = event.clientX;
    drag.lastAt = now;

    const length = visibleProjects.length;
    if (!length) return;
    posRef.current = drag.from - dx / DRAG_STEP;
    velRef.current = 0;
    const near = Math.round(posRef.current);
    if (near !== targetRef.current) {
      targetRef.current = near;
      setIndex(wrap(near, length));
    }
    place();
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    dragRef.current = null;
    if (!drag.moved) return;
    const release = Math.max(-1800, Math.min(1800, drag.v));
    velRef.current = -release / DRAG_STEP;
    const next = Math.round(posRef.current - release / 1400);
    targetRef.current = next;
    setIndex(wrap(next, visibleProjects.length));
    kick();
  };

  const onCardClick = (projectIndex: number) => {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    if (projectIndex === activeIndex) {
      setPreview(selected);
      return;
    }
    selectProject(projectIndex);
  };

  const onStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (!selected) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jumpTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jumpTo(Math.max(0, visibleProjects.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      setPreview(selected);
    }
  };

  if (!selected) {
    return (
      <div className="hidden h-[500px] items-center justify-center text-xs text-terminal-dim lg:flex">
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
          className="relative h-[500px] cursor-grab touch-none overflow-hidden select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal active:cursor-grabbing"
        >
          {visibleProjects.map((project, projectIndex) => {
            const active = projectIndex === activeIndex;
            const distance = Math.min(
              Math.abs(projectIndex - activeIndex),
              count - Math.abs(projectIndex - activeIndex),
            );
            const showImage = (project.thumb || project.image) && distance <= 4;
            const renderImage = showImage && (hydrated || distance === 0);
            return (
              <button
                key={project.name}
                ref={(element) => {
                  if (element) buttonsRef.current.set(project.name, element);
                  else buttonsRef.current.delete(project.name);
                }}
                type="button"
                id={`project-option-${projectIndex}`}
                role="option"
                aria-selected={active}
                tabIndex={-1}
                onClick={() => onCardClick(projectIndex)}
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
                  className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pt-6 pb-2 text-[10px] font-medium tracking-wide text-white/90 transition-opacity duration-300 ${
                    active ? "opacity-0" : "opacity-100"
                  }`}
                >
                  {project.name}
                </span>
                <span
                  ref={(element) => {
                    if (element) shadesRef.current.set(project.name, element);
                    else shadesRef.current.delete(project.name);
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-background"
                  style={{ opacity: active ? 0 : 1 }}
                />
              </button>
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
            className="pointer-events-none absolute inset-y-0 left-0 z-[200] w-20 bg-gradient-to-r from-background to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-[200] w-20 bg-gradient-to-l from-background to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[200] h-24 bg-gradient-to-t from-background to-transparent"
          />
        </div>
      </div>

      <div className="pointer-events-none relative -mt-32">
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-3">
          <h2
            aria-live="polite"
            aria-atomic="true"
            className="text-3xl font-medium tracking-tight text-foreground"
          >
            {selected.name}
          </h2>
          {(selected.repo || selected.live) && (
            <span className="-mr-1.25 ml-0.25 flex items-center text-terminal-dim">
              {selected.repo && (
                <a
                  href={selected.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="github"
                  className="pointer-events-auto p-1.25 transition-colors duration-150 hover:text-foreground"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-github h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </a>
              )}
              {selected.live && (
                <a
                  href={selected.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="live"
                  className="pointer-events-auto p-1.25 transition-colors duration-150 hover:text-foreground"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-external-link h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path d="M15 3h6v6" />
                    <path d="M10 14 21 3" />
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  </svg>
                </a>
              )}
            </span>
          )}
        </div>

        <p className="mx-auto mt-2 max-w-xl text-center text-[15px] leading-relaxed text-foreground/75">
          {selected.tagline}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center text-[13px] font-medium tracking-[0.12em]">
          <span className="flex flex-wrap items-center justify-center">
            {selected.tech.map((item, i) => (
              <span key={item} className="flex items-center">
                {i > 0 && (
                  <span aria-hidden="true" className="mx-2 text-terminal-dim">
                    ·
                  </span>
                )}
                <span className="text-foreground/90">{item.toLowerCase()}</span>
              </span>
            ))}
          </span>
        </div>

        {selected.highlights.length > 0 && (
          <div className="pointer-events-auto mx-auto mt-8 max-w-2xl rounded-sm border border-border bg-card px-5 py-4 text-left transition-transform duration-300 ease-out hover:scale-105">
            <ul className="space-y-2.5">
              {selected.highlights.map((feature) => (
                <li
                  key={feature}
                  className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground"
                >
                  <span aria-hidden="true" className="shrink-0 text-terminal">
                    ▸
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={preview?.name}
        onClose={() => {
          setPreview(null);
          requestAnimationFrame(() => stageRef.current?.focus());
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setPreview(null);
        }}
        className="fixed inset-0 z-[300] m-0 h-full max-h-none w-full max-w-none cursor-zoom-out items-center justify-center overflow-hidden border-0 bg-transparent p-6 text-foreground backdrop:bg-background/90 backdrop:backdrop-blur-sm open:flex"
      >
        {preview && (
          <>
            <button
              type="button"
              onClick={() => setPreview(null)}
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
                className="max-h-[90vh] max-w-[92vw] rounded-sm border border-border/60 bg-card"
              />
            ) : preview.image ? (
              <img
                src={preview.preview ?? preview.image}
                width={preview.previewWidth}
                height={preview.previewHeight}
                alt={preview.name}
                decoding="async"
                className="max-h-[90vh] max-w-[92vw] rounded-sm border border-border/60 object-contain"
              />
            ) : (
              <div className="text-sm text-terminal-dim">no preview available</div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
};

export default ProjectsWheel;
