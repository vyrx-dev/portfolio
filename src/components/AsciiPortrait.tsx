import { useEffect, useRef, useCallback } from "react";

interface Particle {
  char: string;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  density: number;
  color: string;
}

const MOBILE_RADIUS = 70;
const DESKTOP_RADIUS = 65;

const AsciiPortrait = ({
  src = "/ascii-dp.svg",
  colorSrc = "/icons/icon-512x512.png",
  fallbackColor = "#d4be98",
}) => {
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
        } catch {
          // fallback if colorSrc is absent
        }

        const particles: Particle[] = [];
        doc.querySelectorAll("text").forEach((el) => {
          const x = parseFloat(el.getAttribute("x") || "0");
          const y = parseFloat(el.getAttribute("y") || "0");

          const explicitFill = el.getAttribute("fill");
          let particleColor = explicitFill ?? fallbackColor;
          if (!explicitFill && colorCtx) {
            const pixelData = colorCtx.getImageData(Math.floor(x), Math.floor(y - 4), 1, 1).data;
            if (pixelData[3] > 10) {
              const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;
              if (brightness < 140) {
                particleColor = "#504945";
              } else if (brightness > 220) {
                particleColor = "#ebdbb2";
              } else {
                particleColor = "#d4be98";
              }
            }
          }

          const centerX = w / 2;
          const centerY = h / 2;
          const angle = Math.atan2(y - centerY, x - centerX);
          const distFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
          const spawnDist = distFromCenter + (Math.random() * 350 + 150);
          const spawnAngle = angle + Math.random() * 2;

          particles.push({
            char: el.textContent || "",
            x: centerX + Math.cos(spawnAngle) * spawnDist,
            y: centerY + Math.sin(spawnAngle) * spawnDist,
            baseX: x,
            baseY: y,
            vx: 0,
            vy: 0,
            density: Math.random() * 15 + 5,
            color: particleColor,
          });
        });

        particlesRef.current = particles;
      });
  }, [src, colorSrc, fallbackColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = "8px monospace";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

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

          const swirlX = forceDirectionY;
          const swirlY = -forceDirectionX;

          const directionX = (forceDirectionX + swirlX * 1.5) * force * p.density;
          const directionY = (forceDirectionY + swirlY * 1.5) * force * p.density;

          p.x -= directionX;
          p.y -= directionY;
          p.vx = -directionX * 0.4;
          p.vy = -directionY * 0.4;
        } else {
          const dxBase = p.x - p.baseX;
          const dyBase = p.y - p.baseY;
          const distBaseSq = dxBase * dxBase + dyBase * dyBase;

          if (distBaseSq > 16) {
            const ease = Math.max(3.5, p.density * 0.65);
            p.x -= dxBase / ease;
            p.y -= dyBase / ease;
            p.vx = 0;
            p.vy = 0;
          } else {
            // Glitchy living jiggle/vibration around base position (like tux.rs NextParticle)
            const noise = 2.4;
            const targetX = p.baseX + (Math.random() - 0.5) * noise;
            const targetY = p.baseY + (Math.random() - 0.5) * noise;
            p.vx = (p.vx + (targetX - p.x) * 0.16) * 0.78;
            p.vy = (p.vy + (targetY - p.y) * 0.16) * 0.78;

            // Occasional micro-glitch twitch on random particles
            if (Math.random() < 0.02) {
              p.vx += (Math.random() - 0.5) * 1.8;
              p.vy += (Math.random() - 0.5) * 1.8;
            }

            p.x += p.vx;
            p.y += p.vy;
          }
        }

        const displaced = (p.x - p.baseX) ** 2 + (p.y - p.baseY) ** 2 > 16;
        ctx.fillStyle = displaced ? "#ffffff" : p.color;

        ctx.fillText(p.char, p.x, p.y);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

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

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      toCanvasCoords(e.clientX, e.clientY);
    },
    [toCanvasCoords],
  );

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: -9999, y: -9999 };
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        toCanvasCoords(touch.clientX, touch.clientY);
      }
    },
    [toCanvasCoords],
  );

  const handleTouchEnd = useCallback(() => {
    mouseRef.current = { x: -9999, y: -9999 };
  }, []);

  const handleClick = useCallback(() => {
    for (const p of particlesRef.current) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 260 + 80;
      // eslint-disable-next-line react-hooks/immutability
      p.x = p.baseX + Math.cos(angle) * dist;
      p.y = p.baseY + Math.sin(angle) * dist;
    }
  }, []);

  return (
    <div ref={containerRef} className="flex w-full justify-center">
      <canvas
        ref={canvasRef}
        width={480}
        height={480}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="h-auto w-full max-w-xs cursor-pointer touch-none md:max-w-sm"
      />
    </div>
  );
};

export default AsciiPortrait;
