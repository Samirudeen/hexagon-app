"use client";

import { useEffect, useState } from "react";
import type { AwardItem, AwardsMeta } from "@/types/portfolio";
import { ScrollRevealText } from "./ScrollRevealText";

export function AwardsSection({
  meta,
  awards,
}: {
  meta: AwardsMeta;
  awards: AwardItem[];
}) {
  const [tickerIdx, setTickerIdx] = useState(0);

  useEffect(() => {
    if (awards.length <= 1) return;
    const timer = setInterval(() => {
      setTickerIdx((i) => (i + 1) % awards.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [awards.length]);

  if (awards.length === 0) return null;

  return (
    <section
      id="awardsScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-section-alt)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Summary & Vertical Ticker */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
                {"//"} AWARDS &amp; RECOGNITION
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
                {meta.summaryLine1}
                <br />
                {meta.summaryLine2}
              </p>
            </div>

            {/* Vertical Award Ticker */}
            <div className="mt-10 space-y-2 border-l-2 border-[var(--border-olive)] pl-5">
              {awards.slice(0, 4).map((award, idx) => {
                const isActive = idx === tickerIdx % Math.min(4, awards.length);
                return (
                  <button
                    key={award.id}
                    type="button"
                    onClick={() => setTickerIdx(idx)}
                    className={`flex w-full items-baseline justify-between py-1 text-left transition ${
                      isActive
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-faint)] hover:text-[var(--text-secondary)]"
                    }`}
                  >
                    <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                      {award.platform}
                    </span>
                    <span className="font-mono-tech text-sm text-[var(--accent-olive)]">
                      {award.countLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Scroll Reveal Statement */}
          <div className="lg:col-span-7">
            <ScrollRevealText
              text={meta.statement}
              className="font-display text-2xl font-normal leading-snug tracking-tight sm:text-4xl"
            />
          </div>
        </div>

        {/* Staggered Award Showcase Cards */}
        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {awards.map((award, idx) => {
            const highlighted = idx === tickerIdx;
            return (
              <div
                key={award.id}
                onMouseEnter={() => setTickerIdx(idx)}
                className={`hx-glass hx-spotlight group relative overflow-hidden rounded-2xl border p-3 transition duration-300 ${
                  highlighted
                    ? "-translate-y-2 border-[var(--accent-olive)] shadow-[0_18px_45px_var(--accent-olive-glow)]"
                    : "border-[var(--line-subtle)] hover:-translate-y-1 hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="aspect-square overflow-hidden rounded-xl bg-[var(--bg-void)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={award.imageUrl || `/images/award-${(idx % 6) + 1}.svg`}
                    alt={award.platform}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="truncate font-display text-xs font-medium text-[var(--text-primary)]">
                    {award.platform}
                  </p>
                  <span className="font-mono-tech text-[11px] text-[var(--accent-olive)]">
                    {award.year || award.countLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
