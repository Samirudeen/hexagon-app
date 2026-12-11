"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Compass,
  Contrast,
  Copy,
  FileText,
  Lock,
  Monitor,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import type {
  PortfolioData,
  SurfaceMode,
  ThemePreset,
} from "@/types/portfolio";
import { downloadVCard } from "@/lib/cv-export";

interface CommandItem {
  id: string;
  group: "Navigate" | "Case Studies" | "Surface & Theme" | "Quick Actions";
  label: string;
  hint: string;
  keywords: string;
  icon: "nav" | "work" | "sun" | "gray" | "moon" | "sys" | "palette" | "cv" | "cms" | "copy" | "vcard" | "trail";
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  data,
  theme,
  onThemeChange,
  surfaceMode,
  onSurfaceModeChange,
  trailEnabled,
  onToggleTrail,
  onOpenWork,
  onOpenAi,
  onOpenPersonalize,
  onNotify,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  data: PortfolioData;
  theme: ThemePreset;
  onThemeChange: (t: ThemePreset) => void;
  surfaceMode: SurfaceMode;
  onSurfaceModeChange: (m: SurfaceMode) => void;
  trailEnabled: boolean;
  onToggleTrail: () => void;
  onOpenWork: (workId: number) => void;
  onOpenAi?: () => void;
  onOpenPersonalize?: () => void;
  onNotify: (message: string) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const closePalette = () => {
    onOpenChange(false);
    setQuery("");
    setCursor(0);
  };

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          onOpenChange(false);
          setQuery("");
          setCursor(0);
        } else {
          onOpenChange(true);
        }
      } else if (open && e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        setQuery("");
        setCursor(0);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      queueMicrotask(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const v = data.sectionVisibility;
    const scrollTo = (id: string) => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const items: CommandItem[] = [
      {
        id: "nav-hero",
        group: "Navigate",
        label: "Jump to Hero Overview",
        hint: "#topScroll",
        keywords: "home top hero",
        icon: "nav",
        run: () => scrollTo("topScroll"),
      },
    ];

    if (v.works) {
      items.push({
        id: "nav-works",
        group: "Navigate",
        label: "Jump to Selected Works",
        hint: "#workScroll",
        keywords: "projects portfolio case studies",
        icon: "nav",
        run: () => scrollTo("workScroll"),
      });
    }
    if (v.services) {
      items.push({
        id: "nav-services",
        group: "Navigate",
        label: "Jump to Services",
        hint: "#serviceScroll",
        keywords: "capabilities offerings",
        icon: "nav",
        run: () => scrollTo("serviceScroll"),
      });
    }
    if (v.process) {
      items.push({
        id: "nav-process",
        group: "Navigate",
        label: "Jump to Delivery Process",
        hint: "#processScroll",
        keywords: "workflow s1 s2 s3",
        icon: "nav",
        run: () => scrollTo("processScroll"),
      });
    }
    if (v.aboutCv) {
      items.push({
        id: "nav-about",
        group: "Navigate",
        label: "Jump to About & Curriculum Vitae",
        hint: "#aboutScroll",
        keywords: "experience education certifications cv bio",
        icon: "nav",
        run: () => scrollTo("aboutScroll"),
      });
    }
    if (v.techStack) {
      items.push({
        id: "nav-stack",
        group: "Navigate",
        label: "Jump to Tech Stack & Capability Matrix",
        hint: "#stackScroll",
        keywords: "skills tools qa iso ba jira postman",
        icon: "nav",
        run: () => scrollTo("stackScroll"),
      });
    }
    if (v.awards) {
      items.push({
        id: "nav-awards",
        group: "Navigate",
        label: "Jump to Awards & Recognition",
        hint: "#awardsScroll",
        keywords: "impact milestones honors",
        icon: "nav",
        run: () => scrollTo("awardsScroll"),
      });
    }
    if (v.contact) {
      items.push({
        id: "nav-contact",
        group: "Navigate",
        label: "Jump to Contact Inquiry Form",
        hint: "#contactScroll",
        keywords: "hire message email",
        icon: "nav",
        run: () => scrollTo("contactScroll"),
      });
    }

    items.push(
      {
        id: "nav-cv-page",
        group: "Navigate",
        label: "Open Printable CV / PDF Page",
        hint: "/cv",
        keywords: "resume pdf print a4",
        icon: "cv",
        run: () => router.push("/cv"),
      },
      {
        id: "nav-admin",
        group: "Navigate",
        label: "Open Admin CMS Studio",
        hint: "/admin",
        keywords: "cms studio edit dashboard",
        icon: "cms",
        run: () => router.push("/admin"),
      }
    );

    for (const work of data.works) {
      items.push({
        id: `work-${work.id}`,
        group: "Case Studies",
        label: `${work.title} (${work.year})`,
        hint: work.category,
        keywords: `${work.category} ${work.tags.join(" ")} ${work.summary}`,
        icon: "work",
        run: () => {
          onOpenWork(work.id);
          scrollTo("workScroll");
        },
      });
    }

    const surfaces: Array<{
      id: SurfaceMode;
      label: string;
      icon: CommandItem["icon"];
      keywords: string;
    }> = [
      { id: "light", label: "Surface: Light (Warm Paper Grain)", icon: "sun", keywords: "light bright paper" },
      { id: "gray", label: "Surface: Gray (Architectural Slate Grain)", icon: "gray", keywords: "gray slate stone" },
      { id: "dark", label: "Surface: Dark (Obsidian Grain)", icon: "moon", keywords: "dark black obsidian" },
      { id: "system", label: "Surface: System Auto (Secondary)", icon: "sys", keywords: "system auto os" },
    ];

    for (const s of surfaces) {
      items.push({
        id: `surface-${s.id}`,
        group: "Surface & Theme",
        label: s.label,
        hint: surfaceMode === s.id ? "Active" : "Switch",
        keywords: s.keywords,
        icon: s.icon,
        run: () => {
          onSurfaceModeChange(s.id);
          onNotify(`Switched surface to ${s.id.toUpperCase()}.`);
        },
      });
    }

    const themes: Array<{ id: ThemePreset; label: string }> = [
      { id: "olive", label: "Palette: Olive Obsidian" },
      { id: "lilac", label: "Palette: Lilac Neon" },
      { id: "amethyst", label: "Palette: Royal Amethyst" },
      { id: "orchid", label: "Palette: Orchid Glow" },
      { id: "ultraviolet", label: "Palette: Ultraviolet" },
    ];

    for (const t of themes) {
      items.push({
        id: `theme-${t.id}`,
        group: "Surface & Theme",
        label: t.label,
        hint: theme === t.id ? "Active" : "Apply",
        keywords: `accent color theme ${t.id}`,
        icon: "palette",
        run: () => {
          onThemeChange(t.id);
          onNotify(`Applied ${t.label.replace("Palette: ", "")} palette.`);
        },
      });
    }

    items.push(
      {
        id: "action-copy-email",
        group: "Quick Actions",
        label: `Copy Email (${data.profile.email})`,
        hint: "Clipboard",
        keywords: "email copy contact",
        icon: "copy",
        run: () => {
          void navigator.clipboard?.writeText(data.profile.email);
          onNotify(`Copied ${data.profile.email} to clipboard.`);
        },
      },
      {
        id: "action-download-vcard",
        group: "Quick Actions",
        label: "Download Executive Contact vCard (.vcf)",
        hint: ".vcf",
        keywords: "vcard contact phone save",
        icon: "vcard",
        run: () => {
          downloadVCard(data.profile, data.socials);
          onNotify("Downloaded contact vCard (.vcf).");
        },
      },
      {
        id: "action-toggle-trail",
        group: "Quick Actions",
        label: trailEnabled ? "Disable Cursor Aura Trail" : "Enable Cursor Aura Trail",
        hint: trailEnabled ? "On" : "Off",
        keywords: "cursor aura glow trail",
        icon: "trail",
        run: () => {
          onToggleTrail();
          onNotify(`Cursor trail ${trailEnabled ? "disabled" : "enabled"}.`);
        },
      }
    );

    if (onOpenAi) {
      items.unshift({
        id: "action-ask-ai",
        group: "Quick Actions",
        label: "Open Ask Samir AI & JD Fit Matcher",
        hint: "AI Concierge",
        keywords: "ai assistant chat gemini jd fit match",
        icon: "trail",
        run: () => onOpenAi(),
      });
    }
    if (onOpenPersonalize) {
      items.unshift({
        id: "action-personalize",
        group: "Quick Actions",
        label: "Personalize Your Name & Viewing Lens",
        hint: "Adaptive UX",
        keywords: "name greeting persona lens personalize",
        icon: "palette",
        run: () => onOpenPersonalize(),
      });
    }

    return items;
  }, [
    data,
    theme,
    surfaceMode,
    trailEnabled,
    router,
    onOpenWork,
    onOpenAi,
    onOpenPersonalize,
    onSurfaceModeChange,
    onThemeChange,
    onToggleTrail,
    onNotify,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const safeCursor = Math.min(cursor, Math.max(0, filtered.length - 1));

  if (!open) return null;

  const renderIcon = (kind: CommandItem["icon"]) => {
    switch (kind) {
      case "work":
        return <Briefcase className="h-4 w-4 text-[var(--accent-olive)]" />;
      case "sun":
        return <Sun className="h-4 w-4 text-[var(--accent-primary)]" />;
      case "gray":
        return <Contrast className="h-4 w-4 text-[var(--accent-primary)]" />;
      case "moon":
        return <Moon className="h-4 w-4 text-[var(--accent-primary)]" />;
      case "sys":
        return <Monitor className="h-4 w-4 text-[var(--accent-olive)]" />;
      case "palette":
        return <Palette className="h-4 w-4 text-[var(--accent-primary)]" />;
      case "cv":
        return <FileText className="h-4 w-4 text-[var(--accent-olive)]" />;
      case "cms":
        return <Lock className="h-4 w-4 text-[var(--accent-primary)]" />;
      case "copy":
        return <Copy className="h-4 w-4 text-[var(--accent-olive)]" />;
      case "vcard":
        return <UserPlus className="h-4 w-4 text-[var(--accent-olive)]" />;
      case "trail":
        return <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />;
      default:
        return <Compass className="h-4 w-4 text-[var(--accent-olive)]" />;
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-md"
        onClick={closePalette}
      />

      <div className="hx-glass-strong relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--border-strong)] shadow-2xl">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-[var(--line-subtle)] px-5 py-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent-olive)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(Math.max(0, filtered.length - 1), c + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === "Enter" && filtered[safeCursor]) {
                e.preventDefault();
                filtered[safeCursor].run();
                closePalette();
              }
            }}
            placeholder="Search sections, works, Light/Gray/Dark, or actions..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-chip-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[58vh] overflow-y-auto p-2.5">
          {filtered.length === 0 ? (
            <p className="py-10 text-center font-mono-tech text-xs text-[var(--text-muted)]">
              No matching commands found.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const active = idx === safeCursor;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => {
                        item.run();
                        closePalette();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition ${
                        active
                          ? "border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] text-[var(--text-primary)]"
                          : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-chip)]"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        {renderIcon(item.icon)}
                        <span className="truncate text-sm font-medium">{item.label}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="hidden font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-faint)] sm:inline">
                          {item.group}
                        </span>
                        <span className="rounded-full border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-2.5 py-0.5 font-mono-tech text-[10px] text-[var(--accent-olive-soft)]">
                          {item.hint}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[var(--line-subtle)] px-5 py-2.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-faint)]">
          <span>↑↓ Navigate · ↵ Run · Esc Close</span>
          <span className="text-[var(--accent-olive)]">HEXAGON STUDIO // ⌘K</span>
        </div>
      </div>
    </div>
  );
}
