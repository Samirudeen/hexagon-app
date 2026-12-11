"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/portfolio";

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section className="border-t border-[var(--line-subtle)] bg-transparent py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.22em] text-[var(--accent-olive-soft)]">
            {"//"} CLARITY &amp; GOVERNANCE
          </span>
        </div>
        <h2 className="mt-4 text-center font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
          Frequently <br />
          asked questions
        </h2>

        <div className="mt-14 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openId === item.id;
            const order = String(idx + 1).padStart(2, "0");
            return (
              <div
                key={item.id}
                className={`hx-glass hx-spotlight rounded-2xl border px-5 py-5 transition sm:px-6 ${
                  isOpen
                    ? "border-[var(--border-olive)]"
                    : "border-[var(--line-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono-tech text-xs font-semibold text-[var(--accent-olive)]">
                      {order}
                    </span>
                    <span className="font-display text-lg font-medium text-[var(--text-primary)] sm:text-xl">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--accent-olive)] transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-4 pl-10 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
