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
      className="font-display text-6xl font-semibold tracking-tighter text-white sm:text-7xl"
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
    <section className="hx-grid-bg relative overflow-hidden border-t border-white/10 bg-[#06050A] py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06050A] via-transparent to-[#06050A]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {testimonials.length > 0 && (
          <>
            <p className="text-center font-mono-tech text-xs tracking-[0.22em] text-white/55">
              TRUSTED BY FOUNDERS
            </p>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, idx) => {
                const isFocused = idx === active % testimonials.length;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActive(idx)}
                    className={`cursor-pointer rounded-3xl border p-7 transition duration-300 ${
                      isFocused
                        ? "border-[var(--accent-primary)] bg-[#140E25]/90 shadow-[0_20px_50px_var(--accent-glow)]"
                        : "border-white/10 bg-[#0D0A17]/75 opacity-80 hover:border-white/25 hover:opacity-100"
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
                        <h4 className="font-display text-base font-semibold text-white">
                          {item.authorName}
                        </h4>
                        <p className="text-xs text-white/55">{item.authorTitle}</p>
                      </div>
                    </div>

                    <div className="my-5 h-px bg-white/10" />

                    <p className="text-sm leading-relaxed text-white/85">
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
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-[var(--accent-primary)]"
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
                          : "w-2 bg-white/20"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActive((i) => (i + 1) % testimonials.length)}
                  aria-label="Next testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-[var(--accent-primary)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Impact Metrics Counters */}
        {metrics.length > 0 && (
          <div className="mt-20 grid grid-cols-1 gap-8 border-t border-white/10 pt-16 md:grid-cols-3">
            {metrics.map((m) => (
              <div key={m.id} className="space-y-3">
                <p className="font-mono-tech text-xs tracking-wider text-white/75">
                  <span className="mr-2 text-[var(--accent-primary)]">{"//"}</span>
                  {m.label}
                </p>
                <AnimatedCounter target={m.valueNumber} suffix={m.suffix} />
                <p className="max-w-xs text-sm text-white/55">{m.subtitle}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
