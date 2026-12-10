"use client";

import { useState } from "react";
import type { TechItem } from "@/types/portfolio";

export function TechStackSection({ tech }: { tech: TechItem[] }) {
  const [activeId, setActiveId] = useState<number>(tech[0]?.id ?? 0);

  if (tech.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-void)] py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="text-center font-mono-tech text-xs tracking-[0.22em] text-[var(--text-muted)]">
          TECH STACK
        </p>
      </div>

      <ul className="mt-12 divide-y divide-[var(--line-subtle)] border-y border-[var(--line-subtle)]">
        {tech.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li
              key={item.id}
              onMouseEnter={() => setActiveId(item.id)}
              onClick={() => setActiveId(item.id)}
              className={`group relative cursor-pointer overflow-hidden transition-colors duration-300 ${
                isActive ? "bg-[var(--accent-secondary)]/10" : "hover:bg-[var(--bg-chip)]"
              }`}
            >
              {/* Static Centered Row */}
              <div
                className={`mx-auto flex max-w-7xl items-center justify-between px-5 py-7 transition-opacity duration-300 sm:px-8 ${
                  isActive ? "opacity-0" : "opacity-100"
                }`}
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-3xl font-normal tracking-tight text-[var(--text-secondary)] sm:text-5xl">
                    {item.name}
                  </span>
                  <span className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-faint)]">
                    {item.category}
                  </span>
                </div>
                <span className="font-mono-tech text-lg text-[var(--accent-soft)]">
                  {item.proficiency}%
                </span>
              </div>

              {/* Active Infinite Marquee Strip */}
              <div
                className={`pointer-events-none absolute inset-0 flex items-center transition-opacity duration-300 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className="animate-marquee items-center gap-12">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((dup) => (
                    <div key={dup} className="flex items-center gap-8 whitespace-nowrap">
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
                          {item.name}
                        </span>
                        <span className="font-mono-tech text-base text-[var(--accent-primary)]">
                          {item.proficiency}%
                        </span>
                      </div>
                      <span className="inline-flex h-11 w-24 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--accent-soft)]">
                        {item.category || "STACK"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
