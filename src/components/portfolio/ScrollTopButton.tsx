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
      className={`fixed bottom-7 right-7 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0E0B18]/90 text-[#F5F3FF] shadow-[0_0_24px_rgba(124,58,237,0.35)] backdrop-blur-md transition-all duration-300 hover:scale-105 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{
        backgroundImage: `conic-gradient(var(--accent-primary) ${angle}deg, rgba(192,132,252,0.14) ${angle}deg)`,
        padding: "2px",
      }}
    >
      <span className="flex h-full w-full items-center justify-center rounded-full bg-[#0A0812]">
        <ArrowUp className="h-4 w-4 text-[var(--accent-primary)]" />
      </span>
    </button>
  );
}
