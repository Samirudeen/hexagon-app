"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Globe2, History, Sparkles, UserCheck } from "lucide-react";
import { PERSONA_CONFIGS, type TimezoneOverlapInfo } from "@/lib/personalization";
import type {
  ResolvedSurface,
  SiteProfile,
  VisitorEdgeContext,
  VisitorProfile,
} from "@/types/portfolio";

export function HeroSection({
  profile,
  resolvedSurface = "dark",
  visitor,
  greeting = "Welcome",
  edgeContext,
  overlap,
  lastWorkTitle,
  onOpenPersonalize,
  onResumeWork,
  onOpenAi,
}: {
  profile: SiteProfile;
  resolvedSurface?: ResolvedSurface;
  visitor?: VisitorProfile;
  greeting?: string;
  edgeContext?: VisitorEdgeContext;
  overlap?: TimezoneOverlapInfo | null;
  lastWorkTitle?: string;
  onOpenPersonalize?: () => void;
  onResumeWork?: () => void;
  onOpenAi?: () => void;
}) {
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

      const isLight = resolvedSurface === "light";
      const isGray = resolvedSurface === "gray";

      ctx.fillStyle = isLight ? "#f2efe8" : isGray ? "#23262b" : "#06050A";
      ctx.fillRect(0, 0, w, h);

      // Perspective corridor frames adapting cleanly to Dark / Gray / Light
      const cx = w * 0.52;
      const cy = h * 0.46;
      const frameCount = 14;
      for (let i = 0; i < frameCount; i++) {
        const progress = ((i / frameCount) + (tick * 0.25)) % 1;
        const scale = Math.pow(progress, 1.85);
        const rw = w * 1.15 * scale;
        const rh = h * 1.05 * scale;
        const alpha = Math.sin(progress * Math.PI) * (isLight ? 0.24 : 0.28);

        if (isLight) {
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(109, 40, 217, ${alpha * 0.65})`
              : `rgba(75, 98, 36, ${alpha * 0.55})`;
        } else if (isGray) {
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(192, 132, 252, ${alpha * 0.85})`
              : `rgba(179, 201, 125, ${alpha * 0.7})`;
        } else {
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(192, 132, 252, ${alpha})`
              : `rgba(124, 58, 237, ${alpha * 0.9})`;
        }
        ctx.lineWidth = 1 + scale * 1.6;
        ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
      }

      const g1 = ctx.createRadialGradient(
        w * (0.28 + Math.sin(tick) * 0.05),
        h * 0.35,
        0,
        w * 0.3,
        h * 0.35,
        w * 0.48
      );
      if (isLight) {
        g1.addColorStop(0, "rgba(124, 58, 237, 0.12)");
        g1.addColorStop(0.5, "rgba(75, 98, 36, 0.06)");
        g1.addColorStop(1, "rgba(242, 239, 232, 0)");
      } else {
        g1.addColorStop(0, "rgba(124, 58, 237, 0.24)");
        g1.addColorStop(0.5, "rgba(85, 107, 47, 0.1)");
        g1.addColorStop(1, "rgba(6, 5, 10, 0)");
      }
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
      g2.addColorStop(0, isLight ? "rgba(75, 98, 36, 0.1)" : "rgba(192, 132, 252, 0.18)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [resolvedSurface]);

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
            className="h-full w-full object-cover transition-opacity duration-300"
            style={{ opacity: "var(--hero-media-opacity)" }}
          />
        ) : (
          <canvas ref={canvasRef} className="h-full w-full" />
        )}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--hero-scrim-top), transparent 45%, var(--hero-scrim-bottom))",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at top, transparent 32%, var(--hero-scrim-bottom) 95%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        {/* Immersive Visitor-Aware Welcome Banner */}
        {visitor && (
          <div className="hx-glass hx-spotlight mb-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--border-olive)] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--accent-olive)] shadow-[0_0_12px_var(--accent-olive-glow)]" />
              <div className="text-sm">
                <p className="font-display font-semibold text-[var(--text-primary)] sm:text-base">
                  {visitor.name
                    ? visitor.visitCount > 1
                      ? `${greeting}, Welcome back, ${visitor.name}`
                      : `${greeting}, ${visitor.name}`
                    : `${greeting} to ${profile.displayName}`}
                  {visitor.visitCount > 1 && (
                    <span className="ml-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-olive-soft)]">
                      Visit #{visitor.visitCount}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {PERSONA_CONFIGS[visitor.persona].tagline}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(edgeContext?.city || overlap) && (
                <span className="hx-glass-pill hidden items-center gap-1.5 rounded-full border border-[var(--line-subtle)] px-3 py-1 font-mono-tech text-[10px] text-[var(--text-secondary)] md:inline-flex">
                  <Globe2 className="h-3 w-3 text-[var(--accent-olive)]" />
                  {edgeContext?.city ? `${edgeContext.city} · ` : ""}
                  {overlap ? `${overlap.visitorTime} · ${overlap.diffLabel}` : "Synced"}
                </span>
              )}

              {lastWorkTitle && onResumeWork && visitor.visitCount > 1 && (
                <button
                  type="button"
                  onClick={onResumeWork}
                  className="hx-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3 py-1 font-mono-tech text-[10px] text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)]"
                >
                  <History className="h-3 w-3 text-[var(--accent-olive)]" />
                  Resume {lastWorkTitle}
                </button>
              )}

              {onOpenPersonalize && (
                <button
                  type="button"
                  onClick={onOpenPersonalize}
                  className="hx-glass-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--line-subtle)] px-3 py-1 font-mono-tech text-[10px] text-[var(--text-secondary)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
                >
                  <UserCheck className="h-3 w-3 text-[var(--accent-olive)]" />
                  {visitor.name
                    ? `Lens: ${PERSONA_CONFIGS[visitor.persona].shortLabel}`
                    : "Personalize"}
                </button>
              )}

              {onOpenAi && (
                <button
                  type="button"
                  onClick={onOpenAi}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-olive-deep)] px-3 py-1 font-mono-tech text-[10px] font-semibold text-white transition hover:brightness-110"
                >
                  <Sparkles className="h-3 w-3" />
                  Ask AI
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          {/* Left Column: Roles + Monumental Display Name */}
          <div className="lg:col-span-8">
            <ul className="mb-8 flex flex-wrap gap-2.5">
              {profile.roles.map((role) => (
                <li key={role}>
                  <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium tracking-[0.18em] text-[var(--accent-olive-soft)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-olive)] shadow-[0_0_8px_var(--accent-olive-glow)]" />
                    {role}
                  </span>
                </li>
              ))}
            </ul>

            <h1 className="font-display text-[clamp(3.6rem,11.5vw,9.5rem)] font-bold leading-[0.88] tracking-[-0.04em] text-[var(--text-primary)]">
              {profile.displayName}
              <span className="animate-blink-underscore text-[var(--accent-primary)]">
                _
              </span>
            </h1>
            <p className="mt-4 font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--text-muted)] sm:text-sm">
              {profile.fullName} — {profile.title}
            </p>
          </div>

          {/* Right Column: Glassmorphic Availability, Bio & CTAs */}
          <div className="hx-glass hx-spotlight relative flex flex-col justify-between gap-7 overflow-hidden rounded-3xl border p-6 sm:p-7 lg:col-span-4">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[var(--accent-olive)] via-[var(--accent-primary)] to-transparent opacity-75" />

            <div className="flex items-center justify-between border-b border-[var(--line-subtle)] pb-4 font-mono-tech text-xs tracking-[0.16em]">
              <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    profile.availabilityEnabled
                      ? "animate-pulse bg-[var(--accent-olive)] shadow-[0_0_12px_var(--accent-olive-glow)]"
                      : "bg-[var(--text-faint)]"
                  }`}
                />
                <span>{profile.availabilityText}</span>
              </div>
              <span className="font-mono-tech text-[var(--accent-olive)]">
                © {profile.copyrightYear}
              </span>
            </div>

            <div>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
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
                  className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-5 py-3.5 font-mono-tech text-xs font-medium tracking-[0.16em] text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)]"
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
