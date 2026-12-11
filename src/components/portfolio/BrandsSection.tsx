"use client";

import type { BrandItem } from "@/types/portfolio";
import { sanitizeHttpUrl } from "@/lib/security";

export function BrandsSection({ brands }: { brands: BrandItem[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="border-t border-[var(--line-subtle)] bg-transparent py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center">
          <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
            {"//"} BRANDS AND PARTNERS
          </span>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((b) => {
            const safeLink = sanitizeHttpUrl(b.linkUrl, "#");
            return (
            <a
              key={b.id}
              href={safeLink}
              target={safeLink !== "#" ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="hx-glass hx-spotlight group flex h-24 items-center justify-center rounded-2xl border border-[var(--line-subtle)] px-6 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent-olive)]"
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
                <span className="font-display text-lg font-semibold tracking-[0.22em] text-[var(--text-muted)] transition group-hover:text-[var(--accent-olive)]">
                  {b.name}
                </span>
              )}
            </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
