import { useEffect, useRef } from "react";

/** B&W blurred wave — pointer-reactive noise, downgrades on reduced motion. */
export function WaveShader({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });
  const raf = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (t: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      pointer.current.x += (pointer.current.tx - pointer.current.x) * 0.06;
      pointer.current.y += (pointer.current.ty - pointer.current.y) * 0.06;
      const px = pointer.current.x * w;
      const py = pointer.current.y * h;
      const time = reduced ? 0 : t * 0.00015;

      // layered radial gradients form soft grayscale waves
      const layers = 5;
      for (let i = 0; i < layers; i++) {
        const phase = i * 1.3 + time * (1 + i * 0.4);
        const cx = w * (0.5 + Math.sin(phase) * 0.35) + (px - w / 2) * 0.15;
        const cy = h * (0.5 + Math.cos(phase * 0.8) * 0.5) + (py - h / 2) * 0.15;
        const r = Math.max(w, h) * (0.4 + 0.25 * Math.sin(phase * 0.5));
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const shade = 200 + Math.floor(40 * Math.sin(phase));
        g.addColorStop(0, `rgba(${shade},${shade},${shade},0.35)`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (!reduced) raf.current = requestAnimationFrame(draw);
    };
    raf.current = requestAnimationFrame(draw);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.current.tx = (e.clientX - rect.left) / rect.width;
      pointer.current.ty = (e.clientY - rect.top) / rect.height;
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf.current);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-70 mix-blend-screen ${className}`}
    />
  );
}