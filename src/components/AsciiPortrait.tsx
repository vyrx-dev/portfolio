import { useEffect, useRef, useCallback } from "react";

interface Particle {
  char: string;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  density: number;
  color: string;
}

const MOBILE_RADIUS = 94;
const DESKTOP_RADIUS = 69;

const AsciiPortrait = ({ src = "/ascii-dp.svg", colorSrc = "/icons/icon-512x512.png", fallbackColor = "#d4be98" }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    fetch(src)
      .then((r) => r.text())
      .then(async (text) => {
        const doc = new DOMParser().parseFromString(text, "image/svg+xml");
        const svg = doc.querySelector("svg");
        const w = parseFloat(svg?.getAttribute("width") || "480");
        const h = parseFloat(svg?.getAttribute("height") || "480");

        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = w;
          canvas.height = h;
        }

        // Load the color source image to sample pixel colors
        let colorCtx: CanvasRenderingContext2D | null = null;
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = colorSrc;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });

          const colorCanvas = document.createElement("canvas");
          colorCanvas.width = w;
          colorCanvas.height = h;
          colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });
          if (colorCtx) {
            colorCtx.drawImage(img, 0, 0, w, h);
          }
        } catch (e) {
          console.warn("AsciiPortrait: could not load colorSrc, using fallback color", e);
        }

        const particles: Particle[] = [];
        doc.querySelectorAll("text").forEach((el) => {
          const x = parseFloat(el.getAttribute("x") || "0");
          const y = parseFloat(el.getAttribute("y") || "0");

          // Sample color from image if available
          const explicitFill = el.getAttribute("fill");
          let particleColor = explicitFill ?? fallbackColor;
          if (!explicitFill && colorCtx) {
            // Sample around the center of the character
            const pixelData = colorCtx.getImageData(Math.floor(x), Math.floor(y - 4), 1, 1).data;
            if (pixelData[3] > 10) {
              const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;

              // 3-tone mapping: dark → dark grey, midtone → beige, highlight → cream
              if (brightness < 140) {
                particleColor = "#504945"; // visible outline instead of invisible black
              } else if (brightness > 220) {
                particleColor = "#ebdbb2";
              } else {
                particleColor = "#d4be98";
              }
            }
          }

          // orbital vortex effect on load
          const centerX = w / 2;
          const centerY = h / 2;

          // calculate angle relative to center point
          const angle = Math.atan2(y - centerY, x - centerX);
          const distFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);

          // push them far out, twisting their angle like a galaxy
          const spawnDist = distFromCenter + (Math.random() * 350 + 150);
          const spawnAngle = angle + (Math.random() * 2);

          particles.push({
            char: el.textContent || "",
            x: centerX + Math.cos(spawnAngle) * spawnDist,
            y: centerY + Math.sin(spawnAngle) * spawnDist,
            baseX: x,
            baseY: y,
            density: (Math.random() * 15) + 5, // smaller range for smoother movement
            color: particleColor,
          });
        });

        particlesRef.current = particles;
      });
  }, [src, colorSrc, fallbackColor]);

  // animation loop — HTML5 Canvas render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = "8px monospace";
      ctx.textBaseline = "alphabetic";

      const particles = particlesRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      const radius = window.innerWidth > 768 ? DESKTOP_RADIUS : MOBILE_RADIUS;
      const radiusSq = radius * radius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const dx = mx - p.x;
        const dy = my - p.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < radiusSq && distSq > 0) {
          const distance = Math.sqrt(distSq);
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (radius - distance) / radius;

          // Add a twisting vortex force perpendicular to the radial force
          const swirlX = forceDirectionY;
          const swirlY = -forceDirectionX;

          // Combine outward push with swirling twist
          const directionX = (forceDirectionX + swirlX * 1.5) * force * p.density;
          const directionY = (forceDirectionY + swirlY * 1.5) * force * p.density;

          p.x -= directionX;
          p.y -= directionY;
        } else {
          // unique deceleration based on particle density
          const ease = p.density * 0.85;

          const dxBase = p.x - p.baseX;
          if (Math.abs(dxBase) < 0.5) {
            p.x = p.baseX;
          } else {
            p.x -= dxBase / ease;
          }

          const dyBase = p.y - p.baseY;
          if (Math.abs(dyBase) < 0.5) {
            p.y = p.baseY;
          } else {
            p.y -= dyBase / ease;
          }
        }

        // displaced dark particles reveal themselves brighter so the
        // repel effect is visible and dynamic
        const displaced = (p.x - p.baseX) ** 2 + (p.y - p.baseY) ** 2 > 2;
        ctx.fillStyle = displaced && p.color === "#504945" ? "#7a736a" : p.color;

        ctx.fillText(p.char, p.x, p.y);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // convert mouse/touch position to Canvas coordinate space
  const toCanvasCoords = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseRef.current = {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    toCanvasCoords(e.clientX, e.clientY);
  }, [toCanvasCoords]);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -9999, y: -9999 };
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault(); // prevent page scroll while interacting
    const touch = e.touches[0];
    toCanvasCoords(touch.clientX, touch.clientY);
  }, [toCanvasCoords]);

  const handleTouchEnd = useCallback(() => {
    mouseRef.current = { x: -9999, y: -9999 };
  }, []);

  return (
    <div ref={containerRef} className="flex justify-center w-full">
      <canvas
        ref={canvasRef}
        width={480}
        height={480}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="w-full h-auto max-w-xs md:max-w-sm cursor-default touch-none"
      />
    </div>
  );
};

export default AsciiPortrait;
