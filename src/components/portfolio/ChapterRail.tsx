"use client";

import { useEffect, useMemo, useState } from "react";
import type { SectionVisibility } from "@/types/portfolio";

interface ChapterDef {
  id: string;
  code: string;
  label: string;
}

export function ChapterRail({ visibility }: { visibility: SectionVisibility }) {
  const chapters = useMemo<ChapterDef[]>(() => {
    const list: ChapterDef[] = [{ id: "topScroll", code: "01", label: "HERO" }];
    if (visibility.works) list.push({ id: "workScroll", code: "02", label: "WORKS" });
    if (visibility.services) list.push({ id: "serviceScroll", code: "03", label: "SERVICES" });
    if (visibility.process) list.push({ id: "processScroll", code: "04", label: "PROCESS" });
    if (visibility.aboutCv) list.push({ id: "aboutScroll", code: "05", label: "ABOUT" });
    if (visibility.techStack) list.push({ id: "stackScroll", code: "06", label: "STACK" });
    if (visibility.awards) list.push({ id: "awardsScroll", code: "07", label: "AWARDS" });
    if (visibility.contact) list.push({ id: "contactScroll", code: "08", label: "CONTACT" });
    return list;
  }, [visibility]);

  const [activeId, setActiveId] = useState<string>("topScroll");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const pct = height > 0 ? Math.min(100, Math.max(0, (top / height) * 100)) : 0;
      setProgress(pct);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <>
      {/* Top Viewport Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[var(--accent-secondary)] via-[var(--accent-primary)] to-[var(--accent-olive)] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Right-Edge Scroll-Spy Chapter Rail */}
      <nav
        aria-label="Page sections"
        className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex"
      >
        {chapters.map((ch) => {
          const active = ch.id === activeId;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="group flex items-center gap-2"
              aria-current={active ? "location" : undefined}
            >
              <span
                className={`hx-glass-pill rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.16em] transition-all duration-200 ${
                  active
                    ? "border-[var(--border-olive)] bg-[var(--accent-olive-wash)] text-[var(--accent-olive-soft)] opacity-100 translate-x-0"
                    : "border-[var(--line-subtle)] text-[var(--text-muted)] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                }`}
              >
                {ch.code} · {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? "h-5 w-1.5 bg-[var(--accent-olive)] shadow-[0_0_12px_var(--accent-olive-glow)]"
                    : "h-1.5 w-1.5 bg-[var(--line-strong)] group-hover:bg-[var(--accent-primary)]"
                }`}
              />
            </a>
          );
        })}
      </nav>
    </>
  );
}
