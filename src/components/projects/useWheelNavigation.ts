import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { ProjectView } from "../ProjectsInteractive";
import {
  ARC_REACH,
  ARC_RADIUS,
  ARC_SMALL,
  ARC_STEP,
  ARC_TILT,
  CARD_H,
  CARD_W,
  DRAG_STEP,
  SPRING_RESPONSE,
  offOf,
  wrap,
} from "./wheelGeometry";

interface DragState {
  id: number;
  startX: number;
  from: number;
  moved: boolean;
  lastX: number;
  lastAt: number;
  v: number;
}

interface UseWheelNavigationOptions {
  projects: ProjectView[];
  stageRef: RefObject<HTMLDivElement | null>;
  buttonRefs: RefObject<Map<string, HTMLButtonElement>>;
  shadeRefs: RefObject<Map<string, HTMLSpanElement>>;
  previewOpen: boolean;
  onActivate: (project: ProjectView) => void;
}

// Owns the spring physics and every input that moves the arc: drag, wheel, keys and card clicks.
const useWheelNavigation = ({
  projects,
  stageRef,
  buttonRefs,
  shadeRefs,
  previewOpen,
  onActivate,
}: UseWheelNavigationOptions) => {
  const [index, setIndex] = useState(0);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<DragState | null>(null);
  const movedRef = useRef(false);

  const count = projects.length;
  const activeIndex = Math.min(index, Math.max(0, count - 1));

  const place = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cx = stage.clientWidth / 2;
    const cy = 165;
    const smear = Math.min(4, Math.abs(velRef.current) * 0.5);

    projects.forEach((project, k) => {
      const button = buttonRefs.current.get(project.name);
      const shade = shadeRefs.current.get(project.name);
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
  }, [projects, count, stageRef, buttonRefs, shadeRefs]);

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
  }, [place, stageRef]);

  useEffect(() => {
    place();
  }, [place]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, []);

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

  const move = useCallback(
    (direction: number) => {
      const length = projects.length;
      if (!length) return;
      const next = Math.round(targetRef.current) + direction;
      targetRef.current = next;
      setIndex(wrap(next, length));
      kick();
    },
    [projects.length, kick],
  );

  const jumpTo = useCallback(
    (k: number) => {
      const length = projects.length;
      if (!length) return;
      targetRef.current =
        Math.round(targetRef.current) + offOf(k, Math.round(targetRef.current), length);
      setIndex(k);
      kick();
    },
    [projects.length, kick],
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
      if (previewOpen || !window.matchMedia("(min-width: 1024px)").matches) return;
      if (stage.contains(event.target as Node)) return;

      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, summary, [contenteditable='true']"))
        return;

      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 120 || rect.top > window.innerHeight - 120) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Enter") {
        const selected = projects[activeIndex];
        if (!selected) return;
        event.preventDefault();
        onActivate(selected);
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [activeIndex, move, onActivate, previewOpen, projects, stageRef]);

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
  }, [move, stageRef]);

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

    const length = projects.length;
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
    setIndex(wrap(next, projects.length));
    kick();
  };

  const onCardClick = (projectIndex: number) => {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    if (projectIndex === activeIndex) {
      onActivate(projects[activeIndex]);
      return;
    }
    selectProject(projectIndex);
  };

  const onStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const selected = projects[activeIndex];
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
      jumpTo(Math.max(0, projects.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      onActivate(selected);
    }
  };

  return {
    activeIndex,
    move,
    resetWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onStageKeyDown,
    onCardClick,
  };
};

export default useWheelNavigation;
