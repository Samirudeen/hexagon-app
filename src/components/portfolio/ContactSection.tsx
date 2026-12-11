"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { ContactOptions, SiteProfile } from "@/types/portfolio";

export function ContactSection({
  profile,
  options,
  prefillName = "",
  prefillInterest = "",
  prefillDetails = "",
  onNameCaptured,
}: {
  profile: SiteProfile;
  options: ContactOptions;
  prefillName?: string;
  prefillInterest?: string;
  prefillDetails?: string;
  onNameCaptured?: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState("");
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (prefillDetails) {
      queueMicrotask(() => setDetails(prefillDetails));
    }
  }, [prefillDetails]);

  const matchedInterest = useMemo(() => {
    if (!prefillInterest) return "";
    const kw = prefillInterest.toLowerCase();
    return (
      options.interests.find((opt) => opt.toLowerCase().includes(kw)) || ""
    );
  }, [options.interests, prefillInterest]);

  const effectiveName = name || prefillName;
  const effectiveInterest = interest || matchedInterest;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: effectiveName,
          email,
          interest: effectiveInterest,
          budget,
          details,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatus({
          type: "error",
          text: json.error || "Could not send message. Please check your details.",
        });
      } else {
        if (effectiveName.trim()) {
          onNameCaptured?.(effectiveName.trim());
        }
        setStatus({
          type: "success",
          text: "Message received. I will get back to you shortly.",
        });
        setName("");
        setEmail("");
        setInterest("");
        setBudget("");
        setDetails("");
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending message.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contactScroll"
      className="relative overflow-hidden border-t border-[var(--line-subtle)] bg-[var(--bg-section-alt)] py-24 sm:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 20%, var(--accent-olive-glow), transparent 50%), radial-gradient(circle at 75% 25%, var(--accent-glow), transparent 55%)",
          opacity: 0.65,
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          {/* Architectural Crosshair Monogram */}
          <div className="hx-glass relative flex h-24 w-24 items-center justify-center rounded-2xl border border-[var(--border-olive)] text-[var(--text-primary)]">
            <span className="absolute -left-2 top-1/2 h-px w-4 bg-[var(--accent-olive)]" />
            <span className="absolute -right-2 top-1/2 h-px w-4 bg-[var(--accent-olive)]" />
            <span className="absolute -top-2 left-1/2 h-4 w-px bg-[var(--accent-olive)]" />
            <span className="absolute -bottom-2 left-1/2 h-4 w-px bg-[var(--accent-olive)]" />
            <svg width="40" height="44" viewBox="0 0 24 26" fill="none">
              <path
                d="M12 1.5L22 7.25V18.75L12 24.5L2 18.75V7.25L12 1.5Z"
                fill="var(--accent-olive-glow)"
                fillOpacity="0.4"
                stroke="var(--accent-olive)"
                strokeWidth="1.5"
              />
              <text
                x="12"
                y="16"
                textAnchor="middle"
                fill="currentColor"
                fontSize="8"
                fontWeight="700"
                fontFamily="monospace"
              >
                {profile.monogram.slice(0, 2).toUpperCase()}
              </text>
            </svg>
          </div>

          <div className="sm:text-right">
            <span className="hx-glass-pill inline-flex items-center gap-2 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-olive-soft)]">
              {"//"} DIRECT INQUIRY
            </span>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Let’s start <br />
              creating together
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="hx-glass hx-spotlight mt-12 space-y-5 rounded-3xl border p-6 sm:p-9">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="hx-field">
              <input
                type="text"
                required
                placeholder=" "
                value={effectiveName}
                onChange={(e) => setName(e.target.value)}
                className="hx-input"
              />
              <label className="hx-label">
                Name <span className="text-[var(--accent-primary)]">*</span>
              </label>
            </div>

            <div className="hx-field">
              <input
                type="email"
                required
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="hx-input"
              />
              <label className="hx-label">
                Email <span className="text-[var(--accent-primary)]">*</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <select
              value={effectiveInterest}
              onChange={(e) => setInterest(e.target.value)}
              className="h-[54px] w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
            >
              <option value="" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                You are interested in...
              </option>
              {options.interests.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-[54px] w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
            >
              <option value="" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                Budget in USD...
              </option>
              {options.budgets.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="hx-field">
            <input
              type="text"
              required
              placeholder=" "
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="hx-input"
            />
            <label className="hx-label">
              Project details <span className="text-[var(--accent-primary)]">*</span>
            </label>
          </div>

          {status && (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
                status.type === "success"
                  ? "border-[var(--border-olive)] bg-[var(--accent-olive-deep)]/20 text-[var(--accent-olive-soft)]"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-500"
              }`}
            >
              {status.type === "success" && (
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-olive)]" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] px-7 py-4 font-mono-tech text-xs font-semibold tracking-[0.18em] text-white shadow-[0_0_28px_var(--accent-glow)] transition hover:scale-[1.02] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "SENDING..." : "SUBMIT MESSAGE"}
            </button>

            <p className="text-sm text-[var(--text-muted)]">
              say hello —{" "}
              <a
                href={`mailto:${profile.email}`}
                className="font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
              >
                {profile.email}
              </a>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
