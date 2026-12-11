"use client";

import { useMemo, useState } from "react";
import { PERSONA_CONFIGS } from "@/lib/personalization";
import type { TechItem, VisitorPersona } from "@/types/portfolio";

function getMaturityTier(proficiency: number): "Principal" | "Advanced" | "Proficient" {
  if (proficiency >= 92) return "Principal";
  if (proficiency >= 86) return "Advanced";
  return "Proficient";
}

export function TechStackSection({
  tech,
  persona = "general",
  onCategoryTrack,
}: {
  tech: TechItem[];
  persona?: VisitorPersona;
  onCategoryTrack?: (category: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeId, setActiveId] = useState<number>(tech[0]?.id ?? 0);
  const recommendedCat = PERSONA_CONFIGS[persona].recommendedStackCategory;

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(tech.map((t) => t.category.trim()).filter(Boolean))
    );
    return ["All", ...unique];
  }, [tech]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return tech;
    return tech.filter((t) => t.category.trim() === selectedCategory);
  }, [tech, selectedCategory]);

  const avgMastery = useMemo(() => {
    if (filtered.length === 0) return 0;
    const sum = filtered.reduce((acc, item) => acc + item.proficiency, 0);
    return Math.round(sum / filtered.length);
  }, [filtered]);

  if (tech.length === 0) return null;

  const radius = 22;
  const circumference = 2 * Math.PI * radius;

  return (
    <section
      id="stackScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-transparent py-24 sm:py-32"
    >
      {/* Shared gradient def for radial rings */}
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
        <defs>
          <linearGradient id="hx-capability-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-olive)" />
            <stop offset="100%" stopColor="var(--accent-primary)" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header + Live Capability Telemetry */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
              {"//"} TECH STACK &amp; CAPABILITY MATRIX
            </span>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Disciplines &amp; Tooling
            </h2>
          </div>

          <div className="hx-glass hx-spotlight grid grid-cols-3 gap-4 rounded-2xl border border-[var(--border-olive)] px-5 py-4 sm:gap-6">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
                Capabilities
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                {String(filtered.length).padStart(2, "0")}
              </p>
            </div>
            <div className="border-x border-[var(--line-subtle)] px-4 sm:px-6">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
                Avg Mastery
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--accent-olive)]">
                {avgMastery}%
              </p>
            </div>
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
                Lens
              </p>
              <p className="mt-1 truncate font-mono-tech text-xs font-semibold text-[var(--accent-soft)]">
                {selectedCategory}
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter Pill Bar */}
        <div className="mt-9 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  onCategoryTrack?.(cat);
                }}
                className={`rounded-full px-4 py-2 font-mono-tech text-xs tracking-wider transition ${
                  isSelected
                    ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_20px_var(--accent-glow)]"
                    : "hx-glass-pill border border-[var(--line-subtle)] text-[var(--text-muted)] hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
                {recommendedCat === cat && cat !== "All" && (
                  <span className="ml-1.5 text-[10px] text-[var(--accent-olive)]">★</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bento Capability Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isFocal = item.id === activeId;
            const tier = getMaturityTier(item.proficiency);
            const clamped = Math.max(0, Math.min(100, item.proficiency));
            const dashOffset = circumference * (1 - clamped / 100);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                onMouseEnter={() => setActiveId(item.id)}
                className={`hx-glass hx-spotlight group flex flex-col justify-between rounded-3xl border p-6 text-left transition duration-300 hover:-translate-y-1 ${
                  isFocal
                    ? "border-[var(--accent-olive)] shadow-[0_20px_50px_var(--accent-olive-glow)]"
                    : "border-[var(--line-subtle)] hover:border-[var(--border-olive)]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent-olive-soft)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-olive)]" />
                      {item.category || "Capability"}
                    </span>
                    <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-[var(--text-primary)] sm:text-xl">
                      {item.name}
                    </h3>
                  </div>

                  {/* SVG Radial Mastery Ring */}
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
                      <circle
                        cx="28"
                        cy="28"
                        r={radius}
                        fill="none"
                        stroke="var(--line-subtle)"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="28"
                        cy="28"
                        r={radius}
                        fill="none"
                        stroke="url(#hx-capability-ring-grad)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-500"
                      />
                    </svg>
                    <span className="absolute font-mono-tech text-[11px] font-bold text-[var(--text-primary)]">
                      {item.proficiency}%
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                    <span className="text-[var(--text-faint)]">Maturity Tier</span>
                    <span
                      className={
                        tier === "Principal"
                          ? "font-semibold text-[var(--accent-olive)]"
                          : "text-[var(--accent-soft)]"
                      }
                    >
                      {tier}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--line-subtle)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-secondary)] via-[var(--accent-primary)] to-[var(--accent-olive)] transition-all duration-500"
                      style={{ width: `${clamped}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
