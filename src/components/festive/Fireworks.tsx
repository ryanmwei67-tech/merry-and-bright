import { useEffect, useRef } from "react";

import { onCelebrate, prefersReducedMotion, readToken } from "@/lib/festive";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
  size: number;
  color: string;
  kind: "spark" | "confetti" | "rocket";
  spin: number;
  angle: number;
}

/** Fireworks and confetti overlay, started with celebrate(). Never takes clicks. */
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let particles: Particle[] = [];
    let frame = 0;
    let running = false;
    let last = 0;
    let width = 0;
    let height = 0;
    const timers: number[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const palette = () => [
      readToken("--gold"),
      readToken("--gold-soft"),
      readToken("--primary"),
      readToken("--snow"),
      readToken("--pine-bright"),
    ];
    const pick = (colors: string[]) => colors[Math.floor(Math.random() * colors.length)] ?? "white";

    const burst = (x: number, y: number, colors: string[]) => {
      const main = pick(colors);
      const count = 70 + Math.floor(Math.random() * 40);
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 90 + Math.random() * 230;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 0,
          ttl: 1.1 + Math.random() * 0.9,
          size: 1.6 + Math.random() * 1.8,
          color: Math.random() > 0.25 ? main : pick(colors),
          kind: "spark",
          spin: 0,
          angle: 0,
        });
      }
    };

    const rocket = (colors: string[]) => {
      const x = width * (0.12 + Math.random() * 0.76);
      particles.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 60,
        vy: -(height * (0.75 + Math.random() * 0.35)),
        life: 0,
        ttl: 0.75 + Math.random() * 0.3,
        size: 2.4,
        color: pick(colors),
        kind: "rocket",
        spin: 0,
        angle: 0,
      });
    };

    const confetti = (colors: string[]) => {
      const count = Math.min(220, Math.floor(width / 5));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: -20 - Math.random() * height * 0.6,
          vx: (Math.random() - 0.5) * 80,
          vy: 110 + Math.random() * 190,
          life: 0,
          ttl: 5 + Math.random() * 2,
          size: 5 + Math.random() * 6,
          color: pick(colors),
          kind: "confetti",
          spin: (Math.random() - 0.5) * 10,
          angle: Math.random() * Math.PI,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const colors = palette();
      const next: Particle[] = [];
      for (const p of particles) {
        p.life += dt;
        if (p.kind === "rocket") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 260 * dt;
          if (p.life >= p.ttl) {
            burst(p.x, p.y, colors);
            continue;
          }
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          next.push(p);
          continue;
        }
        if (p.life >= p.ttl || p.y > height + 40) continue;
        if (p.kind === "spark") {
          p.vx *= 1 - 1.6 * dt;
          p.vy = p.vy * (1 - 1.6 * dt) + 120 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.x += (p.vx + Math.sin(p.life * 3 + p.angle) * 40) * dt;
          p.y += p.vy * dt;
          p.angle += p.spin * dt;
          ctx.globalAlpha = Math.min(1, (p.ttl - p.life) / 0.8);
          ctx.fillStyle = p.color;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        }
        next.push(p);
      }
      particles = next;
      ctx.globalAlpha = 1;
      if (particles.length > 0 || timers.length > 0) {
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
        ctx.clearRect(0, 0, width, height);
        canvas.dataset["active"] = "false";
      }
    };

    const start = () => {
      if (prefersReducedMotion()) return;
      resize();
      const colors = palette();
      canvas.dataset["active"] = "true";
      confetti(colors);
      for (let i = 0; i < 9; i++) {
        const id = window.setTimeout(() => {
          timers.splice(timers.indexOf(id), 1);
          rocket(colors);
          if (i % 3 === 0) rocket(colors);
        }, i * 420);
        timers.push(id);
      }
      if (!running) {
        running = true;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    const off = onCelebrate(start);
    return () => {
      off();
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-testid="fireworks"
      data-active="false"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
