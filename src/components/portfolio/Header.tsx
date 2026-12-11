"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Contrast, FileText, Lock, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import type {
  ResolvedSurface,
  SectionVisibility,
  SiteProfile,
  SocialLink,
  SurfaceMode,
} from "@/types/portfolio";

const QUICK_SURFACES: {
  id: ResolvedSurface;
  label: string;
  Icon: typeof Sun;
}[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "gray", label: "Gray", Icon: Contrast },
  { id: "dark", label: "Dark", Icon: Moon },
];

export function Header({
  profile,
  visibility,
  socials,
  surfaceMode,
  resolvedSurface,
  systemPref,
  onSurfaceModeChange,
  onOpenCommandPalette,
}: {
  profile: SiteProfile;
  visibility: SectionVisibility;
  socials: SocialLink[];
  surfaceMode: SurfaceMode;
  resolvedSurface: ResolvedSurface;
  systemPref: "light" | "dark";
  onSurfaceModeChange: (m: SurfaceMode) => void;
  onOpenCommandPalette?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState("--:--:--");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: profile.timezone || "UTC",
        }).format(now);
        setClock(formatted);
      } catch {
        setClock(new Date().toISOString().slice(11, 19));
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [profile.timezone]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { num: "01 /", label: "HOME", href: "#topScroll", show: true },
    { num: "02 /", label: "WORKS", href: "#workScroll", show: visibility.works },
    { num: "03 /", label: "SERVICES", href: "#serviceScroll", show: visibility.services },
    { num: "04 /", label: "ABOUT", href: "#aboutScroll", show: visibility.aboutCv },
    { num: "05 /", label: "CV", href: "/cv", show: true, isRoute: true },
    { num: "06 /", label: "CONTACT", href: "#contactScroll", show: visibility.contact },
  ].filter((item) => item.show);

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "hx-glass-strong border-b border-[var(--border-subtle)]" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="#topScroll"
            className="group flex items-center gap-3 text-[var(--text-primary)]"
            aria-label={profile.displayName}
          >
            <div className="hx-glass-pill relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-olive)] transition group-hover:border-[var(--accent-olive)] group-hover:shadow-[0_0_20px_var(--accent-olive-glow)]">
              <svg width="22" height="24" viewBox="0 0 24 26" fill="none">
                <path
                  d="M12 1.5L22 7.25V18.75L12 24.5L2 18.75V7.25L12 1.5Z"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.75"
                />
                <text
                  x="12"
                  y="16"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {profile.monogram.slice(0, 2).toUpperCase()}
                </text>
              </svg>
            </div>
            <span className="hidden font-display text-sm font-semibold tracking-[0.18em] text-[var(--text-secondary)] sm:inline">
              {profile.displayName}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className="font-mono-tech text-xs tracking-[0.14em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  <span className="mr-1 text-[var(--accent-primary)]">{item.num}</span>
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="font-mono-tech text-xs tracking-[0.14em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  <span className="mr-1 text-[var(--accent-primary)]">{item.num}</span>
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="hidden text-right md:block">
              <a
                href={`mailto:${profile.email}`}
                className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
              >
                {profile.email}
              </a>
              <p className="inline-flex items-center justify-end gap-1.5 font-mono-tech text-[11px] tracking-[0.12em] text-[var(--text-muted)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-olive)]" />
                {profile.timezone || "UTC"}{" "}
                <span className="text-[var(--accent-olive-soft)]">{clock}</span>
              </p>
            </div>

            {/* Quick Command Palette Trigger */}
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                title="Open Command Palette (Ctrl+K / ⌘K)"
                aria-label="Open Command Palette"
                className="hx-glass-pill hidden items-center gap-2 rounded-full border border-[var(--line-subtle)] px-3 py-1.5 font-mono-tech text-[11px] text-[var(--text-muted)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)] md:inline-flex"
              >
                <Search className="h-3 w-3 text-[var(--accent-olive)]" />
                <span className="tracking-wider">⌘K</span>
              </button>
            )}

            {/* Compact Primary Surface Switcher (Light / Gray / Dark) */}
            <div
              role="group"
              aria-label="Surface mode"
              className="hx-glass-pill hidden items-center gap-0.5 rounded-full border border-[var(--line-subtle)] p-1 sm:flex"
            >
              {QUICK_SURFACES.map(({ id, label, Icon }) => {
                const isExplicit = surfaceMode === id;
                const isResolved = resolvedSurface === id && surfaceMode === "system";
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSurfaceModeChange(id)}
                    title={`${label} mode`}
                    aria-label={`${label} mode`}
                    className={`relative flex h-7 w-7 items-center justify-center rounded-full transition ${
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
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="hx-glass-pill flex items-center gap-2 rounded-full border border-[var(--border-olive)] px-4 py-2 font-mono-tech text-xs tracking-[0.14em] text-[var(--text-primary)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-wash)]"
            >
              <Menu className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
              MENU
            </button>
          </div>
        </div>
      </header>

      {/* Offcanvas Full-Screen Menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto px-6 py-8 backdrop-blur-2xl sm:px-12"
          style={{ backgroundColor: "var(--bg-drawer)" }}
        >
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
            <span className="font-display text-lg font-semibold tracking-[0.2em] text-[var(--text-primary)]">
              {profile.displayName}
              <span className="text-[var(--accent-primary)]">_</span>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 font-mono-tech text-xs tracking-widest text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
            >
              <X className="h-4 w-4 text-[var(--accent-primary)]" />
              CLOSE
            </button>
          </div>

          <div className="mx-auto w-full max-w-7xl overflow-hidden py-6">
            <ul className="divide-y divide-[var(--line-subtle)]">
              {[
                { label: "Works", sub: "View Works", href: "#workScroll", show: visibility.works },
                { label: "Services", sub: "View Services", href: "#serviceScroll", show: visibility.services },
                { label: "About & CV", sub: "View Experience", href: "#aboutScroll", show: visibility.aboutCv },
                { label: "Printable CV", sub: "Open PDF CV", href: "/cv", show: true, isRoute: true },
                { label: "Contact", sub: "Start a Project", href: "#contactScroll", show: visibility.contact },
              ]
                .filter((x) => x.show)
                .map((item) => (
                  <li key={item.label} className="group py-4 sm:py-5">
                    {item.isRoute ? (
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between gap-6"
                      >
                        <span className="font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] transition group-hover:text-[var(--accent-primary)] sm:text-6xl">
                          {item.label}
                        </span>
                        <div className="hidden w-72 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
                          <div className="animate-marquee-fast gap-6 font-mono-tech text-sm text-[var(--text-secondary)]">
                            {[0, 1, 2, 3].map((k) => (
                              <span key={k} className="whitespace-nowrap">
                                <span className="text-[var(--accent-primary)]">{"//"}</span>{" "}
                                {item.sub}
                              </span>
                            ))}
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between gap-6"
                      >
                        <span className="font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] transition group-hover:text-[var(--accent-primary)] sm:text-6xl">
                          {item.label}
                        </span>
                        <div className="hidden w-72 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
                          <div className="animate-marquee-fast gap-6 font-mono-tech text-sm text-[var(--text-secondary)]">
                            {[0, 1, 2, 3].map((k) => (
                              <span key={k} className="whitespace-nowrap">
                                <span className="text-[var(--accent-primary)]">{"//"}</span>{" "}
                                {item.sub}
                              </span>
                            ))}
                          </div>
                        </div>
                      </a>
                    )}
                  </li>
                ))}
            </ul>
          </div>

          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[var(--line-subtle)] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              {/* Surface Mode Switcher for Mobile & Menu */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)] p-1">
                {QUICK_SURFACES.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSurfaceModeChange(id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[11px] transition ${
                      surfaceMode === id
                        ? "bg-[var(--accent-secondary)] text-white"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onSurfaceModeChange("system")}
                  title={`System auto (${systemPref})`}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-mono-tech text-[10px] transition ${
                    surfaceMode === "system"
                      ? "bg-[var(--accent-olive-deep)] text-white"
                      : "text-[var(--text-faint)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  <Monitor className="h-3 w-3" />
                  Auto
                </button>
              </div>

              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenCommandPalette();
                  }}
                  className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-4 py-2 font-mono-tech text-xs text-[var(--accent-olive-soft)] hover:border-[var(--accent-olive)]"
                >
                  <Search className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                  SEARCH ⌘K
                </button>
              )}

              <Link
                href="/cv"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-4 py-2 font-mono-tech text-xs text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                FULL CV / PDF
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-secondary)] px-4 py-2 font-mono-tech text-xs text-white hover:brightness-110"
              >
                <Lock className="h-3.5 w-3.5" />
                CMS PORTAL
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)] transition hover:text-[var(--accent-primary)]"
                >
                  {s.platform}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
