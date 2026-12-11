"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollTopButton() {
  const [angle, setAngle] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;
      setAngle(progress * 360);
      setVisible(scrollTop > 260);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      className={`fixed bottom-20 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_0_24px_var(--accent-glow)] backdrop-blur-md transition-all duration-300 hover:scale-105 sm:bottom-6 sm:right-6 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{
        backgroundImage: `conic-gradient(var(--accent-olive) ${angle}deg, var(--border-subtle) ${angle}deg)`,
        padding: "2px",
      }}
    >
      <span className="hx-glass-strong flex h-full w-full items-center justify-center rounded-full">
        <ArrowUp className="h-4 w-4 text-[var(--accent-olive)]" />
      </span>
    </button>
  );
}
