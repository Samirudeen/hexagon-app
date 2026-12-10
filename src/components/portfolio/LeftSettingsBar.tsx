"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings, X, Sparkles, FileText, Lock } from "lucide-react";
import type { ThemePreset } from "@/types/portfolio";

const THEMES: { id: ThemePreset; name: string; primary: string; secondary: string }[] = [
  { id: "lilac", name: "Lilac Neon", primary: "#C084FC", secondary: "#7C3AED" },
  { id: "amethyst", name: "Royal Amethyst", primary: "#A855F7", secondary: "#6D28D9" },
  { id: "orchid", name: "Orchid Glow", primary: "#E879F9", secondary: "#9333EA" },
  { id: "ultraviolet", name: "Ultraviolet", primary: "#8B5CF6", secondary: "#4C1D95" },
  { id: "olive", name: "Olive Obsidian", primary: "#A3B86C", secondary: "#556B2F" },
];

export function LeftSettingsBar({
  theme,
  onThemeChange,
  trailEnabled,
  onToggleTrail,
}: {
  theme: ThemePreset;
  onThemeChange: (t: ThemePreset) => void;
  trailEnabled: boolean;
  onToggleTrail: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 md:block">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open theme and studio settings"
          className="group flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[#0E0B18]/85 text-[var(--accent-soft)] shadow-[0_0_20px_var(--accent-glow)] backdrop-blur-md transition hover:border-[var(--accent-primary)] hover:text-white"
        >
          <Settings className="h-4 w-4 transition-transform duration-500 group-hover:rotate-90" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[90vw] flex-col justify-between border-r border-[var(--border-subtle)] bg-[#0A0812] p-7 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent-soft)]">
                    THEME STUDIO
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-white/50">
                  Obsidian Accent Palette
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5">
                  {THEMES.map((item) => {
                    const active = theme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onThemeChange(item.id)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-secondary)]/15 text-white"
                            : "border-white/10 bg-white/[0.02] text-white/75 hover:border-white/25"
                        }`}
                      >
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="h-4 w-4 rounded-full"
                            style={{ background: item.primary }}
                          />
                          <span
                            className="h-4 w-4 rounded-full"
                            style={{ background: item.secondary }}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">Cursor Aura Trail</p>
                    <p className="text-xs text-white/50">Desktop canvas glow effect</p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTrail}
                    className={`relative h-6 w-11 rounded-full transition ${
                      trailEnabled ? "bg-[var(--accent-secondary)]" : "bg-white/15"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        trailEnabled ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-5">
              <Link
                href="/cv"
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs font-mono-tech uppercase tracking-wider text-[var(--accent-soft)] transition hover:border-[var(--accent-primary)]"
              >
                <span>Printable CV / PDF</span>
                <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
              </Link>
              <Link
                href="/admin"
                className="flex w-full items-center justify-between rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-secondary)]/20 px-4 py-3 text-xs font-mono-tech uppercase tracking-wider text-white transition hover:bg-[var(--accent-secondary)]/35"
              >
                <span>Open CMS Portal</span>
                <Lock className="h-4 w-4 text-[var(--accent-primary)]" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
