"use client";

import type { ProcessStep } from "@/types/portfolio";

export function ProcessSection({ steps }: { steps: ProcessStep[] }) {
  if (steps.length === 0) return null;

  return (
    <section
      id="processScroll"
      className="relative border-t border-[var(--line-subtle)] bg-transparent py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
          {"//"} DELIVERY WORKFLOW
        </span>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
          The Process
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.id}
              className="hx-glass hx-spotlight group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-8 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-olive)]"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[var(--accent-olive-wash)] blur-2xl transition group-hover:bg-[var(--accent-olive-glow)]" />

              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-olive)] bg-[var(--bg-surface)] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={step.iconUrl || "/images/service-mini-1.svg"}
                      alt={step.code}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  </div>
                  <span className="rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3 py-1 font-mono-tech text-[11px] font-semibold tracking-wider text-[var(--accent-olive-soft)]">
                    PHASE {step.code}
                  </span>
                </div>

                <h3 className="mt-8 font-display text-2xl font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
              </div>

              <div className="mt-8">
                <div className="mb-6 h-px bg-gradient-to-r from-[var(--accent-olive)]/50 via-[var(--line-subtle)] to-transparent" />
                <div className="flex items-start gap-5">
                  <span
                    className="font-display text-4xl font-bold tracking-tighter text-transparent"
                    style={{ WebkitTextStroke: "1.2px var(--accent-olive)" }}
                  >
                    {step.code}
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
