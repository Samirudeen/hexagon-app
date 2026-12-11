"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Contrast,
  FileText,
  Lock,
  Monitor,
  Moon,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type { ResolvedSurface, SurfaceMode, ThemePreset } from "@/types/portfolio";

const THEMES: { id: ThemePreset; name: string; primary: string; secondary: string }[] = [
  { id: "lilac", name: "Lilac Neon", primary: "#C084FC", secondary: "#7C3AED" },
  { id: "amethyst", name: "Royal Amethyst", primary: "#A855F7", secondary: "#6D28D9" },
  { id: "orchid", name: "Orchid Glow", primary: "#E879F9", secondary: "#9333EA" },
  { id: "ultraviolet", name: "Ultraviolet", primary: "#8B5CF6", secondary: "#4C1D95" },
  { id: "olive", name: "Olive Obsidian", primary: "#A3B86C", secondary: "#556B2F" },
];

const PRIMARY_SURFACES: {
  id: ResolvedSurface;
  label: string;
  Icon: typeof Sun;
}[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "gray", label: "Gray", Icon: Contrast },
  { id: "dark", label: "Dark", Icon: Moon },
];

export function LeftSettingsBar({
  theme,
  onThemeChange,
  surfaceMode,
  resolvedSurface,
  systemPref,
  onSurfaceModeChange,
  trailEnabled,
  onToggleTrail,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: {
  theme: ThemePreset;
  onThemeChange: (t: ThemePreset) => void;
  surfaceMode: SurfaceMode;
  resolvedSurface: ResolvedSurface;
  systemPref: "light" | "dark";
  onSurfaceModeChange: (m: SurfaceMode) => void;
  trailEnabled: boolean;
  onToggleTrail: () => void;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  hideTrigger?: boolean;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (onOpenChange) {
      onOpenChange(next);
    } else {
      setInternalOpen(next);
    }
  };

  return (
    <>
      {!hideTrigger && (
        <div className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 md:block">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open theme and studio settings"
            className="hx-glass-strong group flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-olive)] text-[var(--accent-olive-soft)] shadow-[0_0_20px_var(--accent-olive-glow)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
          >
            <Settings className="h-4 w-4 transition-transform duration-500 group-hover:rotate-90" />
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="hx-glass-strong relative z-10 flex h-full w-80 max-w-[90vw] flex-col justify-between overflow-y-auto border-r border-[var(--border-subtle)] p-7 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--line-subtle)] pb-5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span className="font-mono-tech text-xs tracking-[0.2em] text-[var(--accent-soft)]">
                    THEME STUDIO
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close theme studio"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-chip-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Primary Surface Modes + Secondary System */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Surface Mode
                  </p>
                  <span className="rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-olive-soft)]">
                    Grain · {resolvedSurface}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {PRIMARY_SURFACES.map(({ id, label, Icon }) => {
                    const isPrimaryActive = surfaceMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSurfaceModeChange(id)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 font-mono-tech text-[11px] font-medium tracking-wider transition ${
                          isPrimaryActive
                            ? "border-[var(--accent-primary)] bg-[var(--accent-secondary)]/18 text-[var(--text-primary)] shadow-[0_0_14px_var(--accent-glow)]"
                            : "border-[var(--line-subtle)] bg-[var(--bg-chip)] text-[var(--text-muted)] hover:border-[var(--line-strong)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onSurfaceModeChange("system")}
                  className={`mt-2 flex w-full items-center justify-between rounded-xl border px-3 py-2 font-mono-tech text-[11px] transition ${
                    surfaceMode === "system"
                      ? "border-[var(--accent-olive)] bg-[var(--accent-olive-deep)]/18 text-[var(--text-primary)]"
                      : "border-[var(--line-subtle)] bg-transparent text-[var(--text-muted)] hover:border-[var(--line-strong)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Monitor className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                    <span>System (Secondary)</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider opacity-75">
                    Auto · {systemPref === "dark" ? "Dark" : "Light"}
                  </span>
                </button>
              </div>

              <div className="mt-6 border-t border-[var(--line-subtle)] pt-6">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Accent Palette
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2">
                  {THEMES.map((item) => {
                    const active = theme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onThemeChange(item.id)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-secondary)]/15 text-[var(--text-primary)]"
                            : "border-[var(--line-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:border-[var(--line-strong)]"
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

              <div className="mt-6 border-t border-[var(--line-subtle)] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Cursor Aura Trail
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Desktop canvas glow effect
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTrail}
                    aria-label="Toggle cursor aura trail"
                    className={`relative h-6 w-11 rounded-full transition ${
                      trailEnabled ? "bg-[var(--accent-secondary)]" : "bg-[var(--line-strong)]"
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

            <div className="mt-6 space-y-2.5 border-t border-[var(--line-subtle)] pt-5">
              <Link
                href="/cv"
                className="flex w-full items-center justify-between rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-4 py-3 font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-soft)] transition hover:border-[var(--accent-primary)]"
              >
                <span>Printable CV / PDF</span>
                <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
              </Link>
              <Link
                href="/admin"
                className="flex w-full items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--accent-secondary)] px-4 py-3 font-mono-tech text-xs uppercase tracking-wider text-white transition hover:brightness-110"
              >
                <span>Open CMS Portal</span>
                <Lock className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
