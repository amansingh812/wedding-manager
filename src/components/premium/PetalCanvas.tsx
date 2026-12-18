"use client";

import { useEffect, useRef } from "react";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  sway: number;
  phase: number;
  color: string;
}

const COLORS = ["#f28c1c", "#f6a623", "#e8701a", "#d9403b", "#f2b8c6", "#fbd56b"];

/**
 * Falling marigold and rose petals on a canvas. `burst` adds a shower (when the doors open);
 * afterwards a few petals keep drifting. Stops drawing when off screen or when the tab is hidden.
 */
export default function PetalCanvas({ burst, gentle = 14 }: { burst: number; gentle?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const petals = useRef<Petal[]>([]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const make = (fromTop: boolean): Petal => ({
      x: Math.random() * w,
      y: fromTop ? -20 - Math.random() * h * 0.6 : Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 0.5 + Math.random() * 1.1,
      r: 5 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.05,
      sway: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
    });

    if (petals.current.length === 0) {
      for (let i = 0; i < gentle; i++) petals.current.push(make(false));
    }

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    let t = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      t += 1;
      ctx.clearRect(0, 0, w, h);
      const list = petals.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx + Math.sin(t * 0.02 + p.phase) * p.sway * 0.35;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > h + 20) {
          // burst petals go away; the gentle drift keeps a fixed number
          if (list.length > gentle) {
            list.splice(i, 1);
            continue;
          }
          Object.assign(p, make(true), { y: -20 });
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * 0.03 + p.phase)));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r * 0.9, -p.r * 0.6, p.r * 0.7, p.r * 0.7, 0, p.r);
        ctx.bezierCurveTo(-p.r * 0.7, p.r * 0.7, -p.r * 0.9, -p.r * 0.6, 0, -p.r);
        ctx.fill();
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = "#7a2a00";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 0.8);
        ctx.lineTo(0, p.r * 0.8);
        ctx.stroke();
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [gentle]);

  useEffect(() => {
    if (!burst) return;
    const canvas = ref.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (let i = 0; i < 70; i++) {
      petals.current.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.9,
        y: -10 - Math.random() * h * 0.5,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 1.2 + Math.random() * 1.8,
        r: 5 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.08,
        sway: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0],
      });
    }
  }, [burst]);

  return <canvas ref={ref} className="pv-petals" aria-hidden="true" />;
}
