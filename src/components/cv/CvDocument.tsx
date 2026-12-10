"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Briefcase,
  ExternalLink,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Printer,
  Sun,
  Moon,
} from "lucide-react";
import type { PortfolioData, ThemePreset } from "@/types/portfolio";

const VALID_THEMES = new Set<ThemePreset>([
  "lilac",
  "amethyst",
  "orchid",
  "ultraviolet",
  "olive",
]);

export function CvDocument({ data }: { data: PortfolioData }) {
  const [paperMode, setPaperMode] = useState(false);
  const { profile, experiences, education, certifications, tech, works, awards, socials } =
    data;
  const [activeTheme, setActiveTheme] = useState<ThemePreset>(
    profile.themePreset || "lilac"
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hx_theme") as ThemePreset | null;
      if (saved && VALID_THEMES.has(saved)) {
        queueMicrotask(() => setActiveTheme(saved));
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  return (
    <div
      data-theme={activeTheme}
      className={`min-h-screen transition-colors duration-300 ${
        paperMode ? "bg-[#F4F2FA] text-[#14111D]" : "bg-[#06050A] text-[#F5F3FF]"
      }`}
    >
      {/* Floating Action Bar (hidden when printing) */}
      <div className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[#06050A]/85 px-5 py-3.5 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono-tech text-xs text-white/85 transition hover:border-[var(--accent-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              PORTFOLIO
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono-tech text-xs text-white/85 transition hover:border-[var(--accent-primary)]"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              EDIT IN CMS
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaperMode((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono-tech text-xs text-white/85 transition hover:border-[var(--accent-primary)]"
            >
              {paperMode ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  OBSIDIAN VIEW
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  PAPER VIEW
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] px-5 py-2 font-mono-tech text-xs font-semibold text-white shadow-[0_0_24px_var(--accent-glow)] transition hover:brightness-110"
            >
              <Printer className="h-3.5 w-3.5" />
              PRINT / SAVE PDF
            </button>
          </div>
        </div>
      </div>

      {/* CV Document Sheet */}
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        <article
          className={`cv-sheet rounded-3xl border p-7 shadow-2xl sm:p-12 ${
            paperMode
              ? "border-[#D8B4FE]/60 bg-white text-[#14111D]"
              : "border-[var(--border-subtle)] bg-[#0B0914] text-[#F5F3FF]"
          }`}
        >
          {/* Header */}
          <header
            className={`border-b pb-8 ${
              paperMode ? "border-zinc-200" : "border-white/10"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p
                  className={`cv-print-accent font-mono-tech text-xs uppercase tracking-[0.22em] ${
                    paperMode ? "text-[#556B2F]" : "text-[var(--accent-primary)]"
                  }`}
                >
                  CURRICULUM VITAE // {profile.displayName}
                </p>
                <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                  {profile.fullName}
                </h1>
                <p
                  className={`cv-print-muted mt-2 text-lg font-medium ${
                    paperMode ? "text-zinc-700" : "text-white/80"
                  }`}
                >
                  {profile.title}
                </p>
              </div>

              <div
                className={`cv-print-muted space-y-1.5 text-sm ${
                  paperMode ? "text-zinc-600" : "text-white/70"
                }`}
              >
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                  {profile.email}
                </p>
                {profile.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                    {profile.phone}
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                  {profile.location}
                </p>
              </div>
            </div>

            {profile.cvSummary && (
              <p
                className={`mt-6 text-sm leading-relaxed sm:text-base ${
                  paperMode ? "text-zinc-700" : "text-white/75"
                }`}
              >
                {profile.cvSummary}
              </p>
            )}

            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono-tech text-[11px] ${
                      paperMode
                        ? "border-[#556B2F]/30 bg-[#DCE7BA]/35 text-[#3B4C20]"
                        : "border-[var(--border-olive)] bg-[var(--accent-olive-deep)]/15 text-[var(--accent-olive-soft)]"
                    }`}
                  >
                    {s.platform}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ))}
              </div>
            )}
          </header>

          {/* Main 2-column Grid */}
          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left 8 cols: Experience, Education, Selected Projects */}
            <div className="space-y-10 lg:col-span-8">
              {/* Experience */}
              <section>
                <h2 className="cv-print-accent flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  <Briefcase className="h-4 w-4" />
                  Work Experience
                </h2>
                <div className="mt-5 space-y-6">
                  {experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className={`cv-print-break-avoid border-l-2 pl-5 ${
                        paperMode ? "border-purple-300" : "border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold">
                          {exp.role}{" "}
                          <span
                            className={`cv-print-accent ${
                              paperMode ? "text-[#7C3AED]" : "text-[var(--accent-primary)]"
                            }`}
                          >
                            · {exp.company}
                          </span>
                        </h3>
                        <span
                          className={`cv-print-muted font-mono-tech text-xs ${
                            paperMode ? "text-zinc-500" : "text-white/55"
                          }`}
                        >
                          {exp.period}
                        </span>
                      </div>
                      {exp.location && (
                        <p
                          className={`cv-print-muted mt-0.5 text-xs ${
                            paperMode ? "text-zinc-500" : "text-white/50"
                          }`}
                        >
                          {exp.location}
                        </p>
                      )}
                      {exp.description && (
                        <p
                          className={`mt-2 text-sm leading-relaxed ${
                            paperMode ? "text-zinc-700" : "text-white/75"
                          }`}
                        >
                          {exp.description}
                        </p>
                      )}
                      {exp.highlights.length > 0 && (
                        <ul className="mt-2.5 space-y-1.5 text-sm">
                          {exp.highlights.map((h, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="cv-print-accent font-mono-tech text-xs text-[var(--accent-primary)]">
                                {"//"}
                              </span>
                              <span
                                className={
                                  paperMode ? "text-zinc-700" : "text-white/80"
                                }
                              >
                                {h}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Education */}
              <section>
                <h2 className="cv-print-accent flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  <GraduationCap className="h-4 w-4" />
                  Education
                </h2>
                <div className="mt-5 space-y-5">
                  {education.map((edu) => (
                    <div
                      key={edu.id}
                      className={`cv-print-break-avoid border-l-2 pl-5 ${
                        paperMode ? "border-purple-300" : "border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold">
                          {edu.degree}
                        </h3>
                        <span
                          className={`cv-print-muted font-mono-tech text-xs ${
                            paperMode ? "text-zinc-500" : "text-white/55"
                          }`}
                        >
                          {edu.period}
                        </span>
                      </div>
                      <p
                        className={`text-sm font-medium ${
                          paperMode ? "text-zinc-700" : "text-white/80"
                        }`}
                      >
                        {edu.institution} — {edu.location}
                      </p>
                      {edu.description && (
                        <p
                          className={`mt-1.5 text-sm ${
                            paperMode ? "text-zinc-600" : "text-white/65"
                          }`}
                        >
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Key Projects */}
              <section>
                <h2 className="cv-print-accent font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  Selected Projects
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {works.slice(0, 4).map((w) => (
                    <div
                      key={w.id}
                      className={`cv-print-break-avoid rounded-2xl border p-4 ${
                        paperMode
                          ? "border-zinc-200 bg-zinc-50"
                          : "border-white/10 bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <h3 className="font-display text-base font-semibold">
                          {w.title}
                        </h3>
                        <span className="cv-print-accent font-mono-tech text-xs text-[var(--accent-olive)]">
                          {w.year}
                        </span>
                      </div>
                      <p
                        className={`cv-print-muted mt-0.5 text-xs ${
                          paperMode ? "text-zinc-500" : "text-white/55"
                        }`}
                      >
                        {w.category}
                      </p>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          paperMode ? "text-zinc-700" : "text-white/75"
                        }`}
                      >
                        {w.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right 4 cols: Tech Stack, Certifications, Awards, Languages */}
            <aside className="space-y-9 lg:col-span-4">
              {/* Skills */}
              <section className="cv-print-break-avoid">
                <h2 className="cv-print-accent font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                  Core Stack &amp; Tools
                </h2>
                <div className="mt-4 space-y-3.5">
                  {tech.map((t) => (
                    <div key={t.id}>
                      <div className="flex justify-between text-xs font-medium">
                        <span>{t.name}</span>
                        <span className="cv-print-muted font-mono-tech opacity-70">
                          {t.proficiency}%
                        </span>
                      </div>
                      <div
                        className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${
                          paperMode ? "bg-zinc-200" : "bg-white/10"
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-secondary)] via-[var(--accent-primary)] to-[var(--accent-olive)]"
                          style={{ width: `${t.proficiency}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Certifications */}
              {certifications.length > 0 && (
                <section className="cv-print-break-avoid">
                  <h2 className="cv-print-accent flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    <Award className="h-4 w-4" />
                    Certifications
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {certifications.map((c) => (
                      <li key={c.id} className="text-sm">
                        <p className="font-medium">{c.name}</p>
                        <p
                          className={`cv-print-muted text-xs ${
                            paperMode ? "text-zinc-500" : "text-white/55"
                          }`}
                        >
                          {c.issuer} · {c.year}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Awards */}
              {awards.length > 0 && (
                <section className="cv-print-break-avoid">
                  <h2 className="cv-print-accent font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    Honors &amp; Awards
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {awards.map((a) => (
                      <li key={a.id} className="flex items-center justify-between">
                        <span>{a.platform}</span>
                        <span className="cv-print-accent font-mono-tech text-xs text-[var(--accent-olive)]">
                          {a.countLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Languages */}
              {profile.languages.length > 0 && (
                <section className="cv-print-break-avoid">
                  <h2 className="cv-print-accent font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    Languages
                  </h2>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {profile.languages.map((lang) => (
                      <li
                        key={lang}
                        className={paperMode ? "text-zinc-700" : "text-white/80"}
                      >
                        {lang}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}
