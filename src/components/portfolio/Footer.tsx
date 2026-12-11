"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteProfile, SocialLink } from "@/types/portfolio";
import { sanitizeHttpUrl } from "@/lib/security";

export function Footer({
  profile,
  socials,
}: {
  profile: SiteProfile;
  socials: SocialLink[];
}) {
  return (
    <footer className="relative z-10 border-t border-[var(--line-subtle)] bg-transparent pb-24 pt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <span className="hx-glass-pill inline-flex items-center gap-2.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1.5 font-mono-tech text-xs tracking-[0.18em] text-[var(--accent-olive-soft)]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-olive)] shadow-[0_0_10px_var(--accent-olive-glow)]" />
              WORKING GLOBALLY
            </span>
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              {profile.location} · {profile.phone}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--text-muted)]">
              SITEMAP
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#aboutScroll"
                  className="font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="#workScroll"
                  className="font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  Works
                </a>
              </li>
              <li>
                <a
                  href="#serviceScroll"
                  className="font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  Services
                </a>
              </li>
              <li>
                <Link
                  href="/cv"
                  className="font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  Curriculum Vitae
                </Link>
              </li>
              <li>
                <a
                  href="#contactScroll"
                  className="font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono-tech text-xs tracking-[0.2em] text-[var(--text-muted)]">
              SOCIALS
            </p>
            <ul className="mt-4 space-y-2.5">
              {socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={sanitizeHttpUrl(s.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-display text-xl text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                  >
                    {s.platform}
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-faint)]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Giant Editorial Watermark */}
        <div className="mt-16 select-none overflow-hidden border-y border-[var(--line-subtle)] py-6 text-center">
          <p
            className="bg-clip-text font-display text-[clamp(3.2rem,14vw,11.5rem)] font-bold leading-none tracking-[-0.05em] text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(to bottom, var(--watermark-from), var(--accent-olive-glow), transparent)",
            }}
          >
            {profile.displayName}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-xs tracking-[0.14em] text-[var(--text-muted)]">
          <p>
            © {profile.copyrightYear} {profile.fullName.toUpperCase()} — PERSONAL PORTFOLIO &amp; CV
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className="text-[var(--text-muted)] transition hover:text-[var(--accent-primary)]"
            >
              CMS PORTAL
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
            >
              BACK TO TOP ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
