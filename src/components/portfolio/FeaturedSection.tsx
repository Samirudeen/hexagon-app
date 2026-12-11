"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FeaturedItem } from "@/types/portfolio";
import { sanitizeHttpUrl } from "@/lib/security";

function FeaturedCard({ item }: { item: FeaturedItem }) {
  const [cursor, setCursor] = useState({ x: 0, y: 0, inside: false });

  return (
    <a
      href={sanitizeHttpUrl(item.linkUrl, "#workScroll")}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCursor({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          inside: true,
        });
      }}
      onMouseLeave={() => setCursor((c) => ({ ...c, inside: false }))}
      className="hx-glass hx-spotlight group relative block overflow-hidden rounded-3xl border border-[var(--border-subtle)] p-4 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-olive)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--bg-section-alt)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl || "/images/feature-1.svg"}
          alt={item.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        {/* Floating mouse-follower circular button */}
        <div
          className={`pointer-events-none absolute hidden h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--accent-secondary)] text-white shadow-[0_0_24px_var(--accent-glow)] transition-opacity duration-200 md:flex ${
            cursor.inside ? "opacity-100" : "opacity-0"
          }`}
          style={{ left: cursor.x, top: cursor.y }}
        >
          <ArrowRight className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between px-2 pb-1">
        <div>
          <p className="font-mono-tech text-xs tracking-[0.12em] text-[var(--text-muted)]">
            {item.tag}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] transition group-hover:text-[var(--accent-soft)]">
            {item.title}
          </h3>
        </div>
        <span className="rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3 py-1 font-mono-tech text-xs font-semibold text-[var(--accent-olive-soft)]">
          {item.priceOrBadge}
        </span>
      </div>
    </a>
  );
}

export function FeaturedSection({ items }: { items: FeaturedItem[] }) {
  const [page, setPage] = useState(0);

  if (items.length === 0) return null;

  const perPage = 2;
  const maxPage = Math.max(0, Math.ceil(items.length / perPage) - 1);
  const start = page * perPage;
  const visible = items.slice(start, start + perPage);

  return (
    <section className="relative border-t border-[var(--line-subtle)] bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
              {"//"} FEATURED HIGHLIGHTS
            </span>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Featured Highlights
            </h2>
          </div>
          <a
            href="#workScroll"
            className="hx-glass-pill rounded-full border border-[var(--border-olive)] px-6 py-3 font-mono-tech text-xs tracking-[0.18em] text-[var(--accent-olive-soft)] transition hover:bg-[var(--accent-olive-deep)] hover:text-white"
          >
            BROWSE ALL
          </a>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {visible.map((item) => (
            <FeaturedCard key={item.id} item={item} />
          ))}
        </div>

        {items.length > perPage && (
          <div className="mt-9 flex items-center justify-between border-t border-[var(--line-subtle)] pt-6">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)] disabled:opacity-30"
            >
              <ArrowLeft className="h-4 w-4" />
              PREV
            </button>
            <span className="font-mono-tech text-xs text-[var(--text-faint)]">
              PAGE 0{page + 1} / 0{maxPage + 1}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
              disabled={page === maxPage}
              className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)] disabled:opacity-30"
            >
              NEXT
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
