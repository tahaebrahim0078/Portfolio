import { useEffect, useRef } from "react";

const COUNT = 46;

// Drifting embers over every scene. One small canvas, paused when the tab is hidden.
export default function Embers({ className = "cine__embers" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 1.8,
      vx: -12 + Math.random() * 34,
      vy: -(14 + Math.random() * 38),
      life: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.75 ? 350 : 22,
    });
    let embers = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!embers.length) embers = Array.from({ length: COUNT }, () => spawn(true));
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      embers.forEach((e, i) => {
        e.life += dt * 2.2;
        e.x += (e.vx + Math.sin(e.life) * 14) * dt;
        e.y += e.vy * dt;
        if (e.y < -12 || e.x < -12 || e.x > w + 12) embers[i] = spawn(false);
        const glow = 0.35 + 0.35 * Math.sin(e.life * 1.7);
        ctx.fillStyle = `hsla(${e.hue}, 100%, 62%, ${glow})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `hsla(${e.hue}, 100%, 60%, ${glow * 0.22})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
