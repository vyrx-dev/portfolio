// Keep vertical scrolling and pinch zoom native. Change images on a clear sideways swipe.
export function galleryNavigation(host: HTMLElement, move: (step: number) => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  let start: Touch | undefined;
  host.addEventListener(
    "touchstart",
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    options,
  );
  host.addEventListener(
    "touchcancel",
    () => {
      start = undefined;
    },
    options,
  );
  host.addEventListener(
    "touchend",
    (event) => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    },
    options,
  );
  host.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    },
    { signal: controller.signal },
  );
  return () => controller.abort();
}
