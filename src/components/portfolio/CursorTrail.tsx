"use client";

import { useEffect, useRef } from "react";
import type { ResolvedSurface, ThemePreset } from "@/types/portfolio";

interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
  radius: number;
}

const TRAIL_COLORS: Record<ThemePreset, { primary: string; soft: string; secondary: string }> = {
  lilac: { primary: "192, 132, 252", soft: "233, 213, 255", secondary: "124, 58, 237" },
  amethyst: { primary: "168, 85, 247", soft: "221, 214, 254", secondary: "109, 40, 217" },
  orchid: { primary: "232, 121, 249", soft: "245, 208, 254", secondary: "147, 51, 234" },
  ultraviolet: { primary: "139, 92, 246", soft: "237, 233, 254", secondary: "76, 29, 149" },
  olive: { primary: "163, 184, 108", soft: "220, 231, 186", secondary: "85, 107, 47" },
};

export function CursorTrail({
  enabled,
  theme = "lilac",
  surface = "dark",
}: {
  enabled: boolean;
  theme?: ThemePreset;
  surface?: ResolvedSurface;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points: TrailPoint[] = [];
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      points.push({
        x: e.clientX,
        y: e.clientY,
        alpha: 0.72,
        radius: 5.5,
      });
      if (points.length > 28) {
        points.shift();
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const colors = TRAIL_COLORS[theme] ?? TRAIL_COLORS.lilac;
    const isLight = surface === "light";

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const next = points[i + 1];

        if (next) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(next.x, next.y);
          ctx.strokeStyle = `rgba(${isLight ? colors.secondary : colors.primary}, ${p.alpha * (isLight ? 0.35 : 0.45)})`;
          ctx.lineWidth = Math.max(1, p.radius * p.alpha);
          ctx.lineCap = "round";
          ctx.stroke();
        }

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
        gradient.addColorStop(
          0,
          `rgba(${isLight ? colors.secondary : colors.soft}, ${p.alpha * (isLight ? 0.24 : 0.4)})`
        );
        gradient.addColorStop(
          0.5,
          `rgba(${colors.secondary}, ${p.alpha * (isLight ? 0.12 : 0.16)})`
        );
        gradient.addColorStop(1, `rgba(${colors.secondary}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
        ctx.fill();

        p.alpha *= 0.91;
      }

      while (points.length > 0 && points[0].alpha < 0.03) {
        points.shift();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, [enabled, theme, surface]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 hidden xl:block"
    />
  );
}
