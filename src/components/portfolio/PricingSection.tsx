"use client";

import { useState } from "react";
import type { PricingPlan } from "@/types/portfolio";

export function PricingSection({ plans }: { plans: PricingPlan[] }) {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");

  if (plans.length === 0) return null;

  const filtered = plans.filter((p) => p.billingCycle === cycle);
  const displayPlans = filtered.length > 0 ? filtered : plans;

  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-[#080610] py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(192,132,252,0.16),transparent_65%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <h2 className="text-center font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Pricing made easy
        </h2>

        <div className="mt-8 flex justify-center">
          <div className="inline-flex rounded-full border border-white/15 bg-[#0E0B18] p-1.5">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-tech text-xs font-medium transition ${
                cycle === "monthly"
                  ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_20px_var(--accent-glow)]"
                  : "text-white/65 hover:text-white"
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
                  : "text-white/65 hover:text-white"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  cycle === "annual" ? "bg-white" : "bg-transparent"
                }`}
              />
              <span>
                Annually — <span className="text-[var(--accent-soft)]">Save 20%</span>
              </span>
            </button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {displayPlans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border p-8 transition ${
                plan.isFeatured
                  ? "border-[var(--accent-primary)] bg-gradient-to-b from-[#231242] via-[#130C24] to-[#0B0814] shadow-[0_24px_80px_rgba(124,58,237,0.28)]"
                  : "border-white/12 bg-[#0D0A17]/90 hover:border-[var(--border-strong)]"
              }`}
            >
              <div>
                <div
                  className={`h-1 w-16 rounded-full ${
                    plan.isFeatured ? "bg-[var(--accent-primary)]" : "bg-white/25"
                  }`}
                />
                <p className="mt-6 font-mono-tech text-xs uppercase tracking-[0.18em] text-white/75">
                  {plan.name}
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold text-white sm:text-5xl">
                    {plan.price}
                  </span>
                  <span className="text-sm text-white/55">{plan.periodLabel}</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
                  {plan.description}
                </p>

                <a
                  href="#contactScroll"
                  className={`mt-7 block w-full rounded-full py-3.5 text-center font-mono-tech text-xs font-semibold tracking-[0.16em] transition ${
                    plan.isFeatured
                      ? "bg-[var(--accent-primary)] text-[#06050A] hover:brightness-110"
                      : "border border-white/20 text-white hover:border-[var(--accent-primary)] hover:bg-[var(--accent-secondary)]/20"
                  }`}
                >
                  {plan.ctaLabel || "CHOOSE THIS PLAN"}
                </a>

                <div className="my-7 h-px bg-white/10" />

                <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-white/45">
                  What’s included:
                </p>
                <ul className="mt-4 space-y-3">
                  {plan.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-white/85"
                    >
                      <span className="font-mono-tech text-[var(--accent-primary)]">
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
