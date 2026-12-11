"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Code2, ExternalLink, Sparkles, X } from "lucide-react";
import type { WorkItem } from "@/types/portfolio";

export function SelectedWorksSection({ works }: { works: WorkItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalWork, setModalWork] = useState<WorkItem | null>(null);

  if (works.length === 0) return null;

  const activeWork = works[activeIndex % works.length];
  const yearPrefix = activeWork.year.slice(0, 2) || "20";
  const yearSuffix = activeWork.year.slice(2) || "26";

  const prev = () =>
    setActiveIndex((i) => (i - 1 + works.length) % works.length);
  const next = () => setActiveIndex((i) => (i + 1) % works.length);

  return (
    <section
      id="workScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-transparent py-24 sm:py-32"
    >
      {/* Subtle horizon glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-96"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 35% 0%, var(--accent-olive-glow), transparent 60%), radial-gradient(ellipse at 70% 0%, var(--accent-glow), transparent 70%)",
          opacity: 0.7,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Vertical Title Wheel & Rotating Seal */}
          <div className="lg:col-span-5">
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
              {"//"} SELECTED WORKS
            </span>

            <div className="relative mt-6 space-y-2 border-l-2 border-[var(--border-olive)] pl-6">
              {works.map((work, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`block w-full text-left font-display text-3xl font-semibold tracking-tight transition-all duration-300 sm:text-5xl ${
                      isActive
                        ? "translate-x-2 text-[var(--text-primary)]"
                        : "text-[var(--text-faint)] hover:text-[var(--text-secondary)]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      {isActive && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-olive)] shadow-[0_0_14px_var(--accent-olive-glow)]" />
                      )}
                      {work.title}
                    </span>
                  </button>
                );
              })}

              {/* Rotating Award Emblem */}
              <div className="mt-8 inline-flex items-center gap-4 pt-2">
                <div className="hx-glass relative flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-olive)]">
                  <svg
                    viewBox="0 0 100 100"
                    className="animate-spin-slow h-14 w-14 text-[var(--accent-soft)]"
                  >
                    <defs>
                      <path
                        id="workCirclePath"
                        d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                      />
                    </defs>
                    <text fill="currentColor" fontSize="9.5" letterSpacing="2.4">
                      <textPath href="#workCirclePath">
                        FEATURED CASE STUDY • SAMIRUDEEN •
                      </textPath>
                    </text>
                  </svg>
                  <Sparkles className="absolute h-4 w-4 text-[var(--accent-primary)]" />
                </div>
                <p className="max-w-[220px] text-xs leading-relaxed text-[var(--text-muted)]">
                  {activeWork.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Showcase Image (keeps dark caption scrim inside image frame for readability) */}
          <div className="lg:col-span-7">
            <div
              onClick={() => setModalWork(activeWork)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setModalWork(activeWork);
              }}
              className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0E0B18] shadow-[0_24px_80px_var(--accent-glow)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={activeWork.id}
                src={activeWork.imageUrl || "/images/work-1.svg"}
                alt={activeWork.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06050A]/90 via-[#06050A]/25 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#E9D5FF]">
                    {activeWork.category}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                    {activeWork.title}
                  </h3>
                </div>
                <span className="rounded-full border border-white/25 bg-[#06050A]/80 px-4 py-2 font-mono-tech text-xs text-[#E9D5FF] backdrop-blur-md transition group-hover:bg-[var(--accent-secondary)] group-hover:text-white">
                  OPEN CASE STUDY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls Bar */}
        <div className="mt-10 grid grid-cols-1 items-center gap-6 border-t border-[var(--line-subtle)] pt-8 md:grid-cols-12">
          <div className="flex flex-wrap gap-2 md:col-span-5">
            {activeWork.tags.map((tag) => (
              <span
                key={tag}
                className="hx-glass-pill rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] text-[var(--accent-olive-soft)]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-6 md:col-span-4 md:justify-center">
            <button
              type="button"
              onClick={prev}
              className="inline-flex items-center gap-2 font-mono-tech text-xs font-medium tracking-[0.16em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
            >
              <ArrowLeft className="h-4 w-4" />
              PREV
            </button>
            <span className="font-mono-tech text-xs text-[var(--text-faint)]">
              0{activeIndex + 1} / 0{works.length}
            </span>
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 font-mono-tech text-xs font-medium tracking-[0.16em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
            >
              NEXT
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="text-left md:col-span-3 md:text-right">
            <p className="font-display text-5xl font-semibold tracking-tighter text-[var(--text-primary)] sm:text-6xl">
              {yearPrefix}
              <span className="text-[var(--accent-primary)]">{yearSuffix}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Case Study Modal */}
      {modalWork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
            onClick={() => setModalWork(null)}
          />
          <div className="hx-glass-strong relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] p-6 shadow-2xl sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  {modalWork.category} — {modalWork.year}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
                  {modalWork.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalWork(null)}
                aria-label="Close case study"
                className="rounded-full border border-[var(--line-subtle)] p-2 text-[var(--text-muted)] transition hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[#0E0B18]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={modalWork.imageUrl || "/images/work-1.svg"}
                alt={modalWork.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {modalWork.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-deep)]/15 px-3 py-1 font-mono-tech text-[11px] text-[var(--accent-olive-soft)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              <p className="text-base leading-relaxed text-[var(--text-primary)]">
                {modalWork.summary}
              </p>
              {modalWork.caseStudy && (
                <div className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg-chip)] p-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {modalWork.caseStudy}
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {modalWork.liveUrl && (
                <a
                  href={modalWork.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-secondary)] px-5 py-2.5 font-mono-tech text-xs font-medium text-white transition hover:brightness-110"
                >
                  LIVE PREVIEW
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {modalWork.repoUrl && (
                <a
                  href={modalWork.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--line-subtle)] px-5 py-2.5 font-mono-tech text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
                >
                  REPOSITORY
                  <Code2 className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
