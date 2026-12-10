"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import type { SiteProfile } from "@/types/portfolio";

export function HeroSection({ profile }: { profile: SiteProfile }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      tick += 0.008;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Base void black
      ctx.fillStyle = "#06050A";
      ctx.fillRect(0, 0, w, h);

      // Perspective violet corridor frames inspired by hero video backdrop
      const cx = w * 0.52;
      const cy = h * 0.46;
      const frameCount = 14;
      for (let i = 0; i < frameCount; i++) {
        const progress = ((i / frameCount) + (tick * 0.25)) % 1;
        const scale = Math.pow(progress, 1.85);
        const rw = w * 1.15 * scale;
        const rh = h * 1.05 * scale;
        const alpha = Math.sin(progress * Math.PI) * 0.28;

        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(192, 132, 252, ${alpha})`
            : `rgba(124, 58, 237, ${alpha * 0.9})`;
        ctx.lineWidth = 1 + scale * 1.6;
        ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
      }

      // Soft ambient lilac & purple nebula glows
      const g1 = ctx.createRadialGradient(
        w * (0.28 + Math.sin(tick) * 0.05),
        h * 0.35,
        0,
        w * 0.3,
        h * 0.35,
        w * 0.48
      );
      g1.addColorStop(0, "rgba(124, 58, 237, 0.28)");
      g1.addColorStop(0.5, "rgba(88, 28, 135, 0.12)");
      g1.addColorStop(1, "rgba(6, 5, 10, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(
        w * (0.76 + Math.cos(tick * 0.8) * 0.04),
        h * 0.65,
        0,
        w * 0.75,
        h * 0.65,
        w * 0.42
      );
      g2.addColorStop(0, "rgba(192, 132, 252, 0.2)");
      g2.addColorStop(1, "rgba(6, 5, 10, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      id="topScroll"
      className="relative flex min-h-screen flex-col justify-end overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40"
    >
      {/* Dynamic Corridor / Media Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {profile.heroMediaUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.heroMediaUrl}
            alt="Hero backdrop"
            className="h-full w-full object-cover opacity-40"
          />
        ) : (
          <canvas ref={canvasRef} className="h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#06050A]/65 via-transparent to-[#06050A]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_30%,#06050A_95%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          {/* Left Column: Roles + Monumental Display Name */}
          <div className="lg:col-span-8">
            <ul className="mb-8 space-y-2">
              {profile.roles.map((role) => (
                <li key={role} className="overflow-hidden">
                  <span className="inline-flex items-center gap-2.5 font-mono-tech text-xs font-medium tracking-[0.2em] text-[#E9D5FF]/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-olive)]" />
                    {role}
                  </span>
                </li>
              ))}
            </ul>

            <h1 className="font-display text-[clamp(3.6rem,11.5vw,9.5rem)] font-bold leading-[0.88] tracking-[-0.04em] text-white">
              {profile.displayName}
              <span className="animate-blink-underscore text-[var(--accent-primary)]">
                _
              </span>
            </h1>
            <p className="mt-4 font-mono-tech text-xs uppercase tracking-[0.22em] text-white/60 sm:text-sm">
              {profile.fullName} — {profile.title}
            </p>
          </div>

          {/* Right Column: Availability, Bio & CTAs */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-4 font-mono-tech text-xs tracking-[0.16em]">
              <div className="flex items-center gap-2.5 text-white/90">
                <span
                  className={`h-2 w-2 rounded-full ${
                    profile.availabilityEnabled
                      ? "animate-pulse bg-[var(--accent-olive)] shadow-[0_0_12px_var(--accent-olive-glow)]"
                      : "bg-white/30"
                  }`}
                />
                <span>{profile.availabilityText}</span>
              </div>
              <span className="text-white/55">© {profile.copyrightYear}</span>
            </div>

            <div>
              <p className="text-base leading-relaxed text-[var(--text-muted)]">
                {profile.heroBio}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#contactScroll"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] px-6 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.16em] text-white shadow-[0_0_30px_var(--accent-glow)] transition hover:scale-[1.02] hover:brightness-110"
                >
                  START A PROJECT
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <Link
                  href="/cv"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[#0E0B18]/80 px-5 py-3.5 font-mono-tech text-xs font-medium tracking-[0.16em] text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-deep)]/20"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                  VIEW CV
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
