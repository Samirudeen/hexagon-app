"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/portfolio";

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section className="border-t border-[var(--line-subtle)] bg-[var(--bg-void)] py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <h2 className="text-center font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
          Frequently <br />
          asked questions
        </h2>

        <div className="mt-14 divide-y divide-[var(--line-subtle)] border-y border-[var(--line-subtle)]">
          {faqs.map((item, idx) => {
            const isOpen = openId === item.id;
            const order = String(idx + 1).padStart(2, "0");
            return (
              <div key={item.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono-tech text-xs text-[var(--accent-primary)]">
                      {order}
                    </span>
                    <span className="font-display text-lg font-medium text-[var(--text-primary)] sm:text-xl">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--accent-primary)] transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-4 pl-10 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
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
