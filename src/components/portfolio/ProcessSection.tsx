"use client";

import type { ProcessStep } from "@/types/portfolio";

export function ProcessSection({ steps }: { steps: ProcessStep[] }) {
  if (steps.length === 0) return null;

  return (
    <section className="relative border-t border-white/10 bg-[#06050A] py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          The Process
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-b from-[#130D24] to-[#08060E] p-8 transition hover:border-[var(--accent-primary)]"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[var(--accent-secondary)]/15 blur-2xl transition group-hover:bg-[var(--accent-primary)]/25" />

              <div>
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0B18] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={step.iconUrl || "/images/service-mini-1.svg"}
                    alt={step.code}
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>

                <h3 className="mt-8 font-display text-2xl font-semibold leading-snug tracking-tight text-white">
                  {step.title}
                </h3>
              </div>

              <div className="mt-8">
                <div className="mb-6 h-px bg-white/10" />
                <div className="flex items-start gap-5">
                  <span
                    className="font-display text-4xl font-bold tracking-tighter text-transparent"
                    style={{ WebkitTextStroke: "1px var(--accent-primary)" }}
                  >
                    {step.code}
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">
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
