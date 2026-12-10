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
      className="relative overflow-hidden border-t border-white/10 bg-[#080611] py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_35%,rgba(124,58,237,0.18),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(154,179,102,0.12),transparent_50%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Portrait, Signature & Spinning Badge */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:mx-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[radial-gradient(circle_at_50%_28%,rgba(192,132,252,0.22),#0A0812_74%)] shadow-[0_24px_80px_rgba(124,58,237,0.22)]">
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
                  <p className="mt-1 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--accent-soft)]">
                    {profile.location}
                  </p>
                </div>
              </div>

              {/* Spinning Seal */}
              <div className="absolute -bottom-6 -right-4 flex h-28 w-28 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[#0A0812]/95 shadow-[0_0_30px_var(--accent-glow)] backdrop-blur-md sm:-right-7">
                <svg
                  viewBox="0 0 100 100"
                  className="animate-spin-slow h-24 w-24 text-[var(--accent-primary)]"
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
                <span className="absolute font-mono-tech text-xs font-bold text-white">
                  {profile.monogram}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Scroll Reveal Statement + CV Tabs */}
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-xs tracking-[0.22em] text-white/55">
              ABOUT ME &amp; CURRICULUM VITAE
            </p>

            <ScrollRevealText
              text={profile.aboutBio}
              className="mt-5 font-display text-2xl font-normal leading-snug tracking-tight sm:text-4xl"
            />

            <div className="my-8 h-px bg-gradient-to-r from-[var(--accent-primary)]/40 via-white/10 to-transparent" />

            {/* CV Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex rounded-full border border-white/10 bg-[#0E0B18] p-1">
                <button
                  type="button"
                  onClick={() => setTab("experience")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tab === "experience"
                      ? "bg-[var(--accent-secondary)] text-white"
                      : "text-white/60 hover:text-white"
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
                      : "text-white/60 hover:text-white"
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
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  Credentials
                </button>
              </div>

              <Link
                href="/cv"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-white/[0.03] px-4 py-2 font-mono-tech text-xs tracking-wider text-[var(--accent-olive-soft)] transition hover:border-[var(--accent-olive)] hover:bg-[var(--accent-olive-deep)]/25"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
                OPEN PRINTABLE CV / PDF
              </Link>
            </div>

            {/* Tab Body */}
            <div className="mt-6 divide-y divide-white/10">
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
                          <p className="font-display text-lg font-medium text-white">
                            {exp.role}{" "}
                            <span className="text-[var(--accent-primary)]">
                              @ {exp.company}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-white/50">
                            {exp.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tech text-xs text-white/70">
                            {exp.period}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-[var(--accent-primary)] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-3 space-y-2 pl-1 text-sm leading-relaxed text-white/70">
                          {exp.description && <p>{exp.description}</p>}
                          {exp.highlights.length > 0 && (
                            <ul className="space-y-1.5 pt-1">
                              {exp.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <span className="mt-0.5 font-mono-tech text-xs text-[var(--accent-primary)]">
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
                      <p className="font-display text-lg font-medium text-white">
                        {edu.degree}
                      </p>
                      <span className="font-mono-tech text-xs text-[var(--accent-primary)]">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-white/80">
                      {edu.institution} —{" "}
                      <span className="text-white/50">{edu.location}</span>
                    </p>
                    {edu.description && (
                      <p className="mt-2 text-sm leading-relaxed text-white/65">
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
                      <p className="font-display text-base font-medium text-white">
                        {cert.name}
                      </p>
                      <p className="mt-0.5 text-xs text-white/55">
                        {cert.issuer}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs text-[var(--accent-olive)]">
                        {cert.year}
                      </span>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-white/15 px-3 py-1 font-mono-tech text-[11px] text-white/75 hover:border-[var(--accent-primary)]"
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
