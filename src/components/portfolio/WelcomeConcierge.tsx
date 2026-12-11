"use client";

import { useState } from "react";
import { RotateCcw, Sparkles, UserCheck, X } from "lucide-react";
import { PERSONA_CONFIGS, type TimezoneOverlapInfo } from "@/lib/personalization";
import type { VisitorEdgeContext, VisitorPersona, VisitorProfile } from "@/types/portfolio";

const PERSONA_ORDER: VisitorPersona[] = [
  "general",
  "recruiter",
  "govtech",
  "founder",
  "security",
];

export function WelcomeConcierge({
  hydrated,
  visitor,
  greeting,
  edgeContext,
  overlap,
  modalOpen,
  onModalOpenChange,
  onSaveName,
  onSelectPersona,
  onDismissPrompt,
  onReset,
  onNotify,
}: {
  hydrated: boolean;
  visitor: VisitorProfile;
  greeting: string;
  edgeContext: VisitorEdgeContext;
  overlap: TimezoneOverlapInfo | null;
  modalOpen: boolean;
  onModalOpenChange: (next: boolean) => void;
  onSaveName: (name: string) => void;
  onSelectPersona: (p: VisitorPersona) => void;
  onDismissPrompt: () => void;
  onReset: () => void;
  onNotify: (msg: string) => void;
}) {
  const [nameInput, setNameInput] = useState(visitor.name || "");
  const [draftName, setDraftName] = useState(visitor.name || "");

  const showFloatingPrompt =
    hydrated && !modalOpen && !visitor.name && !visitor.dismissedWelcome;

  const handleFloatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      onDismissPrompt();
      return;
    }
    onSaveName(nameInput);
    onNotify(`Personalized welcome active for ${nameInput.trim()}.`);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveName(draftName);
    onModalOpenChange(false);
    if (draftName.trim()) {
      onNotify(`Updated visitor profile for ${draftName.trim()}.`);
    }
  };

  return (
    <>
      {/* Subtle Non-Blocking First-Visit Floating Welcome Prompt */}
      {showFloatingPrompt && (
        <div className="no-print fixed bottom-20 right-4 z-30 w-[340px] max-w-[calc(100vw-2rem)] sm:right-6">
          <form
            onSubmit={handleFloatingSubmit}
            className="hx-glass-strong hx-spotlight rounded-3xl border border-[var(--border-olive)] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-olive)]" />
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent-olive)]">
                  {greeting} · Tailor Tour
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissPrompt}
                aria-label="Dismiss welcome prompt"
                className="rounded-lg p-1 text-[var(--text-faint)] transition hover:bg-[var(--bg-chip-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
              Who am I welcoming today?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Share your name &amp; focus to personalize case study highlights and contact
              setup.
            </p>

            <input
              type="text"
              maxLength={32}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your first name (e.g. Sarah)"
              className="mt-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent-olive)] focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {PERSONA_ORDER.filter((p) => p !== "general").map((p) => {
                const cfg = PERSONA_CONFIGS[p];
                const active = visitor.persona === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onSelectPersona(p)}
                    className={`rounded-full border px-2.5 py-1 font-mono-tech text-[10px] transition ${
                      active
                        ? "border-[var(--accent-olive)] bg-[var(--accent-olive-deep)] text-white"
                        : "border-[var(--line-subtle)] bg-[var(--bg-chip)] text-[var(--text-muted)] hover:border-[var(--border-olive)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {cfg.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onDismissPrompt}
                className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-faint)] hover:text-[var(--text-secondary)]"
              >
                Skip
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-olive-deep)] px-4 py-1.5 font-mono-tech text-[11px] font-semibold text-white transition hover:brightness-110"
              >
                <Sparkles className="h-3 w-3" />
                Personalize
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full Personalization & Lens Modal */}
      {modalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Personalize visitor experience"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
            onClick={() => onModalOpenChange(false)}
          />
          <form
            onSubmit={handleModalSubmit}
            className="hx-glass-strong hx-spotlight relative z-10 w-full max-w-lg rounded-3xl border border-[var(--border-olive)] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-olive)]">
                  {"//"} ADAPTIVE EXPERIENCE
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {visitor.name
                    ? `${greeting}, ${visitor.name}`
                    : `${greeting}, Guest`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onModalOpenChange(false)}
                aria-label="Close personalization modal"
                className="rounded-full border border-[var(--line-subtle)] p-2 text-[var(--text-muted)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(edgeContext.city || overlap) && (
              <div className="mt-4 rounded-2xl border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-4 py-3 text-xs text-[var(--accent-olive-soft)]">
                <p className="font-mono-tech">
                  {edgeContext.city
                    ? `${edgeContext.city}${edgeContext.country ? `, ${edgeContext.country}` : ""} · `
                    : ""}
                  {overlap
                    ? `${overlap.visitorTime} Local · ${overlap.diffLabel}`
                    : "Edge context synced"}
                </p>
              </div>
            )}

            <div className="mt-5">
              <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Your Name (for custom greeting &amp; inquiry prefill)
              </label>
              <input
                type="text"
                maxLength={32}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-olive)] focus:outline-none"
              />
            </div>

            <div className="mt-5">
              <p className="mb-2 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Choose Viewing Lens
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PERSONA_ORDER.map((id) => {
                  const cfg = PERSONA_CONFIGS[id];
                  const active = visitor.persona === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectPersona(id)}
                      className={`flex flex-col rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-[var(--accent-olive)] bg-[var(--accent-olive-wash)] text-[var(--text-primary)]"
                          : "border-[var(--line-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:border-[var(--border-olive)]"
                      }`}
                    >
                      <span className="flex items-center justify-between font-mono-tech text-xs font-semibold">
                        <span>{cfg.label}</span>
                        {active && <UserCheck className="h-3.5 w-3.5 text-[var(--accent-olive)]" />}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                        {cfg.tagline}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line-subtle)] pt-4">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setDraftName("");
                  setNameInput("");
                  onNotify("Visitor preferences cleared.");
                }}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-faint)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-olive-deep)] px-5 py-2.5 font-mono-tech text-xs font-semibold text-white transition hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                SAVE EXPERIENCE
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
