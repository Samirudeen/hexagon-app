"use client";

import { useState } from "react";
import type { PricingPlan } from "@/types/portfolio";

export function PricingSection({ plans }: { plans: PricingPlan[] }) {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");

  if (plans.length === 0) return null;

  const filtered = plans.filter((p) => p.billingCycle === cycle);
  const displayPlans = filtered.length > 0 ? filtered : plans;

  return (
    <section className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-section-alt)] py-24 sm:py-32">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[500px]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at top, var(--accent-glow), transparent 65%)",
          opacity: 0.7,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center">
          <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
            {"//"} ENGAGEMENT OPTIONS
          </span>
        </div>
        <h2 className="mt-4 text-center font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
          Pricing made easy
        </h2>

        <div className="mt-8 flex justify-center">
          <div className="hx-glass-pill inline-flex rounded-full border border-[var(--line-subtle)] p-1.5">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-tech text-xs font-medium transition ${
                cycle === "monthly"
                  ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  cycle === "monthly" ? "bg-white" : "bg-transparent"
                }`}
              />
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-tech text-xs font-medium transition ${
                cycle === "annual"
                  ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  cycle === "annual" ? "bg-white" : "bg-transparent"
                }`}
              />
              <span>
                Annually —{" "}
                <span className={cycle === "annual" ? "text-white/90" : "text-[var(--accent-soft)]"}>
                  Save 20%
                </span>
              </span>
            </button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {displayPlans.map((plan) => (
            <div
              key={plan.id}
              className={`hx-glass relative flex flex-col justify-between overflow-hidden rounded-3xl border p-8 transition ${
                plan.isFeatured
                  ? "border-[var(--accent-olive)] shadow-[0_24px_80px_var(--accent-olive-glow)]"
                  : "border-[var(--line-subtle)] hover:border-[var(--border-strong)]"
              }`}
              style={
                plan.isFeatured
                  ? {
                      backgroundImage:
                        "linear-gradient(to bottom, var(--bg-featured-from), var(--bg-featured-via), var(--bg-featured-to))",
                    }
                  : undefined
              }
            >
              <div>
                <div
                  className={`h-1 w-16 rounded-full ${
                    plan.isFeatured ? "bg-[var(--accent-primary)]" : "bg-[var(--line-strong)]"
                  }`}
                />
                <p className="mt-6 font-mono-tech text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                  {plan.name}
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold text-[var(--text-primary)] sm:text-5xl">
                    {plan.price}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">{plan.periodLabel}</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
                  {plan.description}
                </p>

                <a
                  href="#contactScroll"
                  className={`mt-7 block w-full rounded-full py-3.5 text-center font-mono-tech text-xs font-semibold tracking-[0.16em] transition ${
                    plan.isFeatured
                      ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_20px_var(--accent-glow)] hover:brightness-110"
                      : "border border-[var(--line-strong)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-secondary)]/15"
                  }`}
                >
                  {plan.ctaLabel || "CHOOSE THIS PLAN"}
                </a>

                <div className="my-7 h-px bg-[var(--line-subtle)]" />

                <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--text-faint)]">
                  What’s included:
                </p>
                <ul className="mt-4 space-y-3">
                  {plan.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                    >
                      <span className="font-mono-tech text-[var(--accent-olive)]">
                        {"//"}
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
