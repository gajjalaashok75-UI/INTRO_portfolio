import { useEffect, useRef } from 'react';

/**
 * A 3D constellation field for the hero background.
 *
 * Nodes live in a shallow 3D volume, are projected with a perspective divide and
 * linked to their neighbours, so the result reads like the hero-bg network but
 * with real depth. Motion is entirely self-driven: nodes drift, bounce inside
 * the volume and the whole field sways very slowly. No pointer interaction.
 */

const NODE_RGB = [45, 195, 229];
const NODE_LIGHT_RGB = [130, 228, 255];

const FOCAL = 2.4;
const SPEED_LIMIT = 0.012;
const LINK_DISTANCE = 0.46;

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  tone: number;
}

interface Projected {
  sx: number;
  sy: number;
  scale: number;
  z: number;
}

const rgba = (rgb: readonly number[], alpha: number) =>
  `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;

export default function HeroParticles({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = 0;
    let visible = true;

    let particles: Particle[] = [];
    let elapsed = 0;
    const tilt = { x: 0, y: 0 };

    const spawn = () => {
      const count = Math.max(55, Math.min(140, Math.round((width * height) / 12500)));
      const speed = 0.0022;

      particles = Array.from({ length: count }, () => {
        // Every node floats at the same speed; only the direction differs.
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);

        return {
          x: Math.random() * 2 - 1,
          y: Math.random() * 2 - 1,
          z: Math.random() * 2 - 1,
          vx: speed * Math.sin(phi) * Math.cos(theta),
          vy: speed * Math.sin(phi) * Math.sin(theta),
          vz: speed * Math.cos(phi) * 0.7,
          size: 1.1 + Math.random() * 2.1,
          tone: Math.random(),
        };
      });
    };

    const project = (p: { x: number; y: number; z: number }): Projected => {
      const cosY = Math.cos(tilt.y);
      const sinY = Math.sin(tilt.y);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;

      const cosX = Math.cos(tilt.x);
      const sinX = Math.sin(tilt.x);
      const y1 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const scale = FOCAL / (FOCAL + z2);

      return {
        sx: width / 2 + x1 * scale * (width / 2) * 0.82,
        sy: height / 2 + y1 * scale * (height / 2) * 0.82,
        scale,
        z: z2,
      };
    };

    const update = (dt: number) => {
      const k = dt / 16.667;
      elapsed += dt;

      // Slow autonomous sway keeps the depth readable without any input.
      tilt.x = Math.sin(elapsed * 0.00004) * 0.06;
      tilt.y = Math.sin(elapsed * 0.00006) * 0.16;

      for (const p of particles) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.z += p.vz * k;

        // Keep the volume bounded and gently bounce off its walls.
        if (p.x > 1 || p.x < -1) {
          p.x = Math.max(-1, Math.min(1, p.x));
          p.vx *= -1;
        }
        if (p.y > 1 || p.y < -1) {
          p.y = Math.max(-1, Math.min(1, p.y));
          p.vy *= -1;
        }
        if (p.z > 1 || p.z < -1) {
          p.z = Math.max(-1, Math.min(1, p.z));
          p.vz *= -1;
        }

        // Clamp so impulses never fling the field apart.
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > SPEED_LIMIT) {
          p.vx = (p.vx / speed) * SPEED_LIMIT;
          p.vy = (p.vy / speed) * SPEED_LIMIT;
        }
      }

    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const projected = particles.map((p) => ({ p, proj: project(p) }));

      // Constellation links.
      for (let i = 0; i < projected.length; i += 1) {
        for (let j = i + 1; j < projected.length; j += 1) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y, a.p.z - b.p.z);
          if (dist > LINK_DISTANCE) continue;

          const depth = (a.proj.scale + b.proj.scale) * 0.5;
          const alpha = (1 - dist / LINK_DISTANCE) * 0.52 * Math.min(1.5, depth);
          if (alpha <= 0.012) continue;

          ctx.strokeStyle = rgba(NODE_RGB, alpha);
          ctx.lineWidth = 0.5 * depth;
          ctx.beginPath();
          ctx.moveTo(a.proj.sx, a.proj.sy);
          ctx.lineTo(b.proj.sx, b.proj.sy);
          ctx.stroke();
        }
      }

      // Nodes themselves.
      for (const { p, proj } of projected) {
        const depthAlpha = Math.max(0.18, Math.min(1, proj.scale * 0.72));
        const radius = p.size * proj.scale;
        const color = p.tone > 0.75 ? NODE_LIGHT_RGB : NODE_RGB;

        ctx.fillStyle = rgba(color, depthAlpha * 0.2);
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgba(color, depthAlpha);
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      if (!last) last = time;
      const dt = Math.min(34, time - last);
      last = time;

      update(dt);
      draw();

      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame || reducedMotion) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!particles.length) spawn();
      draw();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };

    resize();

    if (reducedMotion) {
      draw();
      return () => undefined;
    }

    start();

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    observer.observe(wrap);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`pointer-events-none ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
