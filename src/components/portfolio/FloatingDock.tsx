"use client";

import Link from "next/link";
import {
  Contrast,
  FileText,
  Monitor,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { PERSONA_CONFIGS } from "@/lib/personalization";
import type { ResolvedSurface, SurfaceMode, VisitorPersona } from "@/types/portfolio";

const DOCK_SURFACES: {
  id: ResolvedSurface;
  label: string;
  Icon: typeof Sun;
}[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "gray", label: "Gray", Icon: Contrast },
  { id: "dark", label: "Dark", Icon: Moon },
];

export function FloatingDock({
  surfaceMode,
  resolvedSurface,
  systemPref,
  onSurfaceModeChange,
  onOpenCommandPalette,
  onOpenThemeStudio,
  onOpenPersonalize,
  onOpenAi,
  visitorName,
  persona,
  availabilityEnabled,
}: {
  surfaceMode: SurfaceMode;
  resolvedSurface: ResolvedSurface;
  systemPref: "light" | "dark";
  onSurfaceModeChange: (m: SurfaceMode) => void;
  onOpenCommandPalette: () => void;
  onOpenThemeStudio: () => void;
  onOpenPersonalize: () => void;
  onOpenAi: () => void;
  visitorName: string;
  persona: VisitorPersona;
  availabilityEnabled: boolean;
}) {
  const personaShort = PERSONA_CONFIGS[persona].shortLabel;

  return (
    <div
      role="region"
      aria-label="Quick controls dock"
      className="no-print fixed bottom-4 left-1/2 z-40 max-w-[96vw] -translate-x-1/2"
    >
      <div className="hx-glass-strong hx-spotlight flex items-center gap-1 rounded-full border border-[var(--border-olive)] px-2 py-1.5 shadow-2xl sm:gap-1.5 sm:px-3">
        {/* Command Palette Trigger */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Open Command Palette (Ctrl+K / ⌘K)"
          aria-label="Open Command Palette"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)] sm:px-3"
        >
          <Search className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
          <span className="hidden lg:inline">Search</span>
          <kbd className="hidden rounded-full border border-[var(--line-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-faint)] sm:inline">
            ⌘K
          </kbd>
        </button>

        {/* Visitor Persona / Name Pill */}
        <button
          type="button"
          onClick={onOpenPersonalize}
          title="Personalize visitor name & viewing lens"
          aria-label="Personalize experience"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] sm:px-3"
        >
          <User className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
          <span className="max-w-[76px] truncate">
            {visitorName ? visitorName.split(" ")[0] : personaShort}
          </span>
        </button>

        <span aria-hidden="true" className="h-5 w-px bg-[var(--line-subtle)]" />

        {/* Surface Mode Switcher: Primary Light / Gray / Dark + Secondary System */}
        <div role="group" aria-label="Surface mode" className="flex items-center gap-0.5">
          {DOCK_SURFACES.map(({ id, label, Icon }) => {
            const isExplicit = surfaceMode === id;
            const isResolved = resolvedSurface === id && surfaceMode === "system";
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSurfaceModeChange(id)}
                title={`${label} mode`}
                aria-label={`${label} mode`}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                  isExplicit
                    ? "bg-[var(--accent-secondary)] text-white shadow-sm"
                    : isResolved
                      ? "ring-1 ring-[var(--accent-olive)] text-[var(--accent-olive)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-chip-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSurfaceModeChange("system")}
            title={`System auto (${systemPref})`}
            aria-label="Follow system surface mode"
            className={`hidden h-8 w-8 items-center justify-center rounded-full transition sm:flex ${
              surfaceMode === "system"
                ? "bg-[var(--accent-olive-deep)] text-white shadow-sm"
                : "text-[var(--text-faint)] hover:bg-[var(--bg-chip-hover)] hover:text-[var(--text-secondary)]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
        </div>

        <span aria-hidden="true" className="h-5 w-px bg-[var(--line-subtle)]" />

        {/* Theme Studio / Accent Palette Trigger */}
        <button
          type="button"
          onClick={onOpenThemeStudio}
          title="Open Theme Studio & Accent Palette"
          aria-label="Open Theme Studio"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
        >
          <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--accent-primary)" }}
          />
          <span className="hidden lg:inline">Theme</span>
        </button>

        {/* AI Concierge Trigger */}
        <button
          type="button"
          onClick={onOpenAi}
          title="Ask Samir AI & JD Fit Matcher"
          aria-label="Open AI Concierge"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-deep)] px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-white transition hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>

        {/* Quick CV Link */}
        <Link
          href="/cv"
          title="Printable CV / PDF"
          aria-label="Printable CV / PDF"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition hover:border-[var(--accent-olive)] hover:text-[var(--accent-olive)]"
        >
          <FileText className="h-3.5 w-3.5" />
        </Link>

        {/* Quick Availability / Contact CTA */}
        <a
          href="#contactScroll"
          className="hidden items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3 py-1.5 font-mono-tech text-[11px] font-medium tracking-wider text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-deep)] hover:text-white xl:inline-flex"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              availabilityEnabled
                ? "animate-pulse bg-[var(--accent-olive)] shadow-[0_0_8px_var(--accent-olive-glow)]"
                : "bg-[var(--text-faint)]"
            }`}
          />
          LET&apos;S TALK
        </a>
      </div>
    </div>
  );
}
