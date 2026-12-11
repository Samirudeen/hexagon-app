"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/types/portfolio";

export function ServicesSection({ services }: { services: ServiceItem[] }) {
  const [active, setActive] = useState(0);

  if (services.length === 0) return null;
  const current = services[active % services.length];

  return (
    <section
      id="serviceScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-section-alt)] py-24 sm:py-32"
    >
      {/* Crossfading Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        {services.map((s, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={s.bgImageUrl || "/images/service-1.svg"}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
            style={{ opacity: idx === active ? "var(--service-bg-opacity)" : 0 }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--bg-void), transparent 50%, var(--bg-void))",
            opacity: 0.78,
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
              {"//"} CAPABILITIES &amp; SERVICES
            </span>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Services
            </h2>
          </div>

          {/* Service Tabs */}
          <div className="flex flex-wrap gap-2">
            {services.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(idx)}
                className={`rounded-full px-4 py-2 font-mono-tech text-xs tracking-wider transition ${
                  idx === active
                    ? "bg-[var(--accent-secondary)] text-white shadow-[0_0_24px_var(--accent-glow)]"
                    : "hx-glass-pill border border-[var(--line-subtle)] text-[var(--text-muted)] hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
                }`}
              >
                0{idx + 1} / {s.title}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Main Visual */}
          <div className="relative lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={current.id}
                src={current.imageUrl || "/images/service-1.svg"}
                alt={current.title}
                className="h-full w-full object-cover transition duration-500"
              />
              <div className="absolute bottom-5 right-5 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActive((i) => (i - 1 + services.length) % services.length)
                  }
                  aria-label="Previous service"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#06050A]/80 text-white backdrop-blur-md transition hover:border-[var(--accent-primary)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActive((i) => (i + 1) % services.length)}
                  aria-label="Next service"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-secondary)] text-white shadow-md transition hover:brightness-110"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Center Details */}
          <div className="hx-glass hx-spotlight rounded-3xl border p-6 sm:p-8 lg:col-span-5">
            <h3 className="font-display text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
              {current.title}
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {current.description}
            </p>

            <div className="my-7 h-px bg-gradient-to-r from-[var(--accent-olive)] via-[var(--accent-primary)] to-transparent opacity-60" />

            <ul className="space-y-3">
              {current.deliverables.map((d) => (
                <li
                  key={d}
                  className="flex items-center gap-3 text-sm font-medium text-[var(--text-secondary)]"
                >
                  <span className="font-mono-tech text-[var(--accent-olive)]">
                    {"//"}
                  </span>
                  {d}
                </li>
              ))}
            </ul>

            <a
              href="#contactScroll"
              className="hx-glass-pill mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-6 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.16em] text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-deep)] hover:text-white"
            >
              START A PROJECT
              <ArrowUpRight className="h-4 w-4 text-[var(--accent-olive)]" />
            </a>
          </div>

          {/* Floating Mini Preview */}
          <div className="hidden lg:col-span-2 lg:block">
            <div className="hx-glass overflow-hidden rounded-2xl border border-[var(--border-olive)] p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.miniImageUrl || "/images/service-mini-1.svg"}
                alt=""
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
