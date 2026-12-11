"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MetricItem, TestimonialItem } from "@/types/portfolio";

function AnimatedCounter({
  target,
  suffix,
}: {
  target: number;
  suffix: string;
}) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLParagraphElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const duration = 1100;
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <p
      ref={ref}
      className="font-display text-6xl font-semibold tracking-tighter text-[var(--text-primary)] sm:text-7xl"
    >
      {val}
      <span className="text-[var(--accent-primary)]">{suffix}</span>
    </p>
  );
}

export function TestimonialsSection({
  testimonials,
  metrics,
}: {
  testimonials: TestimonialItem[];
  metrics: MetricItem[];
}) {
  const [active, setActive] = useState(0);

  return (
    <section className="hx-grid-bg relative overflow-hidden border-t border-[var(--line-subtle)] bg-transparent py-24 sm:py-32">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, var(--bg-void), transparent 45%, var(--bg-void))",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {testimonials.length > 0 && (
          <>
            <div className="text-center">
              <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
                {"//"} TRUSTED BY FOUNDERS
              </span>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, idx) => {
                const isFocused = idx === active % testimonials.length;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActive(idx)}
                    className={`hx-glass cursor-pointer rounded-3xl border p-7 transition duration-300 ${
                      isFocused
                        ? "border-[var(--accent-olive)] shadow-[0_20px_50px_var(--accent-olive-glow)]"
                        : "border-[var(--line-subtle)] opacity-85 hover:border-[var(--line-strong)] hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.avatarUrl || `/images/avatar-${(idx % 4) + 1}.svg`}
                        alt={item.authorName}
                        className="h-14 w-14 rounded-full border border-[var(--border-strong)] object-cover"
                      />
                      <div>
                        <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                          {item.authorName}
                        </h4>
                        <p className="text-xs text-[var(--text-muted)]">{item.authorTitle}</p>
                      </div>
                    </div>

                    <div className="my-5 h-px bg-[var(--line-subtle)]" />

                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      “{item.quote}”
                    </p>
                  </div>
                );
              })}
            </div>

            {testimonials.length > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setActive(
                      (i) => (i - 1 + testimonials.length) % testimonials.length
                    )
                  }
                  aria-label="Previous testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-2">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActive(idx)}
                      aria-label={`Select testimonial ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === active % testimonials.length
                          ? "w-7 bg-[var(--accent-primary)]"
                          : "w-2 bg-[var(--line-strong)]"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActive((i) => (i + 1) % testimonials.length)}
                  aria-label="Next testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Impact Metrics Counters */}
        {metrics.length > 0 && (
          <div className="mt-20 grid grid-cols-1 gap-8 border-t border-[var(--line-subtle)] pt-16 md:grid-cols-3">
            {metrics.map((m) => (
              <div key={m.id} className="space-y-3">
                <p className="font-mono-tech text-xs tracking-wider text-[var(--text-secondary)]">
                  <span className="mr-2 text-[var(--accent-olive)]">{"//"}</span>
                  {m.label}
                </p>
                <AnimatedCounter target={m.valueNumber} suffix={m.suffix} />
                <p className="max-w-xs text-sm text-[var(--text-muted)]">{m.subtitle}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
