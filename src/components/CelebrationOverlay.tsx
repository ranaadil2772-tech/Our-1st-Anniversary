import React, { useEffect, useRef } from 'react';

interface CelebrationOverlayProps {
  burstTrigger: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  kind: 'spark' | 'confetti' | 'heart';
  rotation: number;
  spin: number;
}

const COLORS = ['#E8C99B', '#FFF8F3', '#A20D32', '#B76E79', '#F5D7A1', '#D94366'];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ burstTrigger }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstTrigger <= 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const w = canvas.width;
    const h = canvas.height;

    // Spawn 3 firework bursts + confetti + floating hearts
    const centers = [
      { x: w * 0.28, y: h * 0.34 },
      { x: w * 0.5, y: h * 0.26 },
      { x: w * 0.72, y: h * 0.36 },
    ];

    centers.forEach((center) => {
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
        const speed = 2.4 + Math.random() * 5.2;
        particlesRef.current.push({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.01,
          size: 2.5 + Math.random() * 2.5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          kind: 'spark',
          rotation: 0,
          spin: 0,
        });
      }
    });

    // Confetti ribbons
    for (let i = 0; i < 65; i++) {
      particlesRef.current.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 2.6,
        vy: 2.2 + Math.random() * 3.2,
        alpha: 1,
        decay: 0.0055 + Math.random() * 0.004,
        size: 6 + Math.random() * 5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        kind: 'confetti',
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
      });
    }

    // Floating hearts rising from bottom
    for (let i = 0; i < 24; i++) {
      particlesRef.current.push({
        x: w * 0.15 + Math.random() * (w * 0.7),
        y: h + 15 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(1.8 + Math.random() * 2.4),
        alpha: 0.95,
        decay: 0.005 + Math.random() * 0.004,
        size: 10 + Math.random() * 9,
        color: i % 2 === 0 ? '#A20D32' : '#E8C99B',
        kind: 'heart',
        rotation: (Math.random() - 0.5) * 0.3,
        spin: (Math.random() - 0.5) * 0.02,
      });
    }

    const drawHeart = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      const s = size * 0.5;
      c.moveTo(0, s * 0.35);
      c.bezierCurveTo(-s, -s * 0.4, -s * 1.6, s * 0.65, 0, s * 1.45);
      c.bezierCurveTo(s * 1.6, s * 0.65, s, -s * 0.4, 0, s * 0.35);
      c.fill();
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.02);

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;
        p.alpha -= p.decay;

        if (p.kind === 'spark') {
          p.vy += 0.06;
          p.vx *= 0.985;
        } else if (p.kind === 'confetti') {
          p.vy += 0.03;
          p.vx += Math.sin(p.y * 0.03) * 0.04;
        } else {
          p.vx += Math.sin(p.y * 0.025) * 0.03;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'spark') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'confetti') {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.5);
        } else {
          drawHeart(ctx, p.size);
        }
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [burstTrigger]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
};
