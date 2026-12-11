"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, Briefcase, ChevronDown, FileText, GraduationCap } from "lucide-react";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  SiteProfile,
} from "@/types/portfolio";
import { ScrollRevealText } from "./ScrollRevealText";
import { sanitizeHttpUrl } from "@/lib/security";

type CvTab = "experience" | "education" | "certifications";

export function AboutCvSection({
  profile,
  experiences,
  education,
  certifications,
}: {
  profile: SiteProfile;
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}) {
  const [tab, setTab] = useState<CvTab>("experience");
  const [expandedId, setExpandedId] = useState<number | null>(
    experiences[0]?.id ?? null
  );

  return (
    <section
      id="aboutScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-section-alt)] py-24 sm:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 35%, var(--accent-glow), transparent 55%), radial-gradient(circle at 80% 75%, var(--accent-olive-glow), transparent 50%)",
          opacity: 0.6,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Portrait, Signature & Spinning Badge */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:mx-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[radial-gradient(circle_at_50%_28%,rgba(192,132,252,0.22),#0E0B18_74%)] shadow-[0_24px_80px_var(--accent-glow)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.portraitUrl || "/images/portrait.svg"}
                  alt={profile.fullName}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06050A] via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="font-display text-2xl font-semibold italic tracking-tight text-white">
                    {profile.fullName}
                  </p>
                  <p className="mt-1 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E9D5FF]">
                    {profile.location}
                  </p>
                </div>
              </div>

              {/* Spinning Seal */}
              <div className="hx-glass-strong absolute -bottom-6 -right-4 flex h-28 w-28 items-center justify-center rounded-full border border-[var(--border-olive)] shadow-[0_0_30px_var(--accent-olive-glow)] sm:-right-7">
                <svg
                  viewBox="0 0 100 100"
                  className="animate-spin-slow h-24 w-24 text-[var(--accent-olive)]"
                >
                  <defs>
                    <path
                      id="aboutSealPath"
                      d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                    />
                  </defs>
                  <text fill="currentColor" fontSize="8.6" letterSpacing="2.2">
                    <textPath href="#aboutSealPath">
                      BUSINESS ANALYSIS • PRODUCT • ISO 27001 •
                    </textPath>
                  </text>
                </svg>
                <span className="absolute font-mono-tech text-xs font-bold text-[var(--text-primary)]">
                  {profile.monogram}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Scroll Reveal Statement + CV Tabs */}
          <div className="lg:col-span-7">
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
              {"//"} ABOUT ME &amp; CURRICULUM VITAE
            </span>

            <ScrollRevealText
              text={profile.aboutBio}
              className="mt-5 font-display text-2xl font-normal leading-snug tracking-tight sm:text-4xl"
            />

            <div className="my-8 h-px bg-gradient-to-r from-[var(--accent-olive)] via-[var(--accent-primary)]/40 to-transparent" />

            {/* CV Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="hx-glass-pill inline-flex rounded-full border border-[var(--line-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => setTab("experience")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tab === "experience"
                      ? "bg-[var(--accent-secondary)] text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  Experience
                </button>
                <button
                  type="button"
                  onClick={() => setTab("education")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tab === "education"
                      ? "bg-[var(--accent-secondary)] text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Education
                </button>
                <button
                  type="button"
                  onClick={() => setTab("certifications")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tab === "certifications"
                      ? "bg-[var(--accent-secondary)] text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  Credentials
                </button>
              </div>

              <Link
                href="/cv"
                className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-4 py-2 font-mono-tech text-xs tracking-wider text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-deep)] hover:text-white"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                OPEN PRINTABLE CV / PDF
              </Link>
            </div>

            {/* Tab Body */}
            <div className="hx-glass hx-spotlight mt-6 divide-y divide-[var(--line-subtle)] rounded-3xl border px-5 py-2 sm:px-7">
              {tab === "experience" &&
                experiences.map((exp) => {
                  const isOpen = expandedId === exp.id;
                  return (
                    <div key={exp.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : exp.id)}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <div>
                          <p className="font-display text-lg font-medium text-[var(--text-primary)]">
                            {exp.role}{" "}
                            <span className="text-[var(--accent-primary)]">
                              @ {exp.company}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {exp.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-2.5 py-0.5 font-mono-tech text-[11px] text-[var(--accent-olive-soft)]">
                            {exp.period}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-[var(--accent-olive)] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-3 space-y-2 pl-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {exp.description && <p>{exp.description}</p>}
                          {exp.highlights.length > 0 && (
                            <ul className="space-y-1.5 pt-1">
                              {exp.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <span className="mt-0.5 font-mono-tech text-xs text-[var(--accent-olive)]">
                                    {"//"}
                                  </span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

              {tab === "education" &&
                education.map((edu) => (
                  <div key={edu.id} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-lg font-medium text-[var(--text-primary)]">
                        {edu.degree}
                      </p>
                      <span className="font-mono-tech text-xs text-[var(--accent-primary)]">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                      {edu.institution} —{" "}
                      <span className="text-[var(--text-muted)]">{edu.location}</span>
                    </p>
                    {edu.description && (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                        {edu.description}
                      </p>
                    )}
                  </div>
                ))}

              {tab === "certifications" &&
                certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div>
                      <p className="font-display text-base font-medium text-[var(--text-primary)]">
                        {cert.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {cert.issuer}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs text-[var(--accent-olive)]">
                        {cert.year}
                      </span>
                      {cert.credentialUrl && sanitizeHttpUrl(cert.credentialUrl) && (
                        <a
                          href={sanitizeHttpUrl(cert.credentialUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-[var(--line-subtle)] px-3 py-1 font-mono-tech text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                        >
                          VERIFY
                        </a>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
