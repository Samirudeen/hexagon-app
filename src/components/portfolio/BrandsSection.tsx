"use client";

import type { BrandItem } from "@/types/portfolio";

export function BrandsSection({ brands }: { brands: BrandItem[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="border-t border-[var(--line-subtle)] bg-[var(--bg-void)] py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="text-center font-mono-tech text-xs tracking-[0.22em] text-[var(--text-muted)]">
          BRANDS AND PARTNERS
        </p>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((b) => (
            <a
              key={b.id}
              href={b.linkUrl || "#"}
              target={b.linkUrl && b.linkUrl !== "#" ? "_blank" : undefined}
              rel="noreferrer"
              className="group flex h-24 items-center justify-center rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg-surface)] px-6 transition hover:border-[var(--accent-primary)] hover:bg-[var(--accent-secondary)]/10"
            >
              {b.logoUrl ? (
                <div className="flex h-14 max-w-full items-center justify-center rounded-xl border border-black/5 bg-white/[0.95] px-4 py-2 shadow-sm transition group-hover:bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.logoUrl}
                    alt={b.name}
                    className="max-h-10 w-auto object-contain"
                  />
                </div>
              ) : (
                <span className="font-display text-lg font-semibold tracking-[0.22em] text-[var(--text-muted)] transition group-hover:text-[var(--accent-soft)]">
                  {b.name}
                </span>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
