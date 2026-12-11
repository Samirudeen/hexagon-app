"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  FileText,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { PERSONA_CONFIGS } from "@/lib/personalization";
import type { VisitorProfile } from "@/types/portfolio";

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  provider?: string;
}

const STARTER_PROMPTS = [
  "Walk me through Samir's ISO 27001 accreditation leadership.",
  "What metrics and impact did he deliver on PayJigawa & PayKaduna?",
  "How does his Business Analysis & QA workflow prevent defects?",
  "Summarize his background for an Executive Product / BA role.",
];

export function AiConciergeDrawer({
  open,
  onOpenChange,
  visitor,
  greeting,
  fullName,
  onDraftInquiry,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  visitor: VisitorProfile;
  greeting: string;
  fullName: string;
  onDraftInquiry: (draftDetails: string) => void;
}) {
  const [tab, setTab] = useState<"chat" | "jd">("chat");
  const [input, setInput] = useState("");
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [jdResult, setJdResult] = useState<string>("");
  const [jdProvider, setJdProvider] = useState<string>("");
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [nextId, setNextId] = useState(1);

  if (!open) return null;

  const getSessionId = () => {
    try {
      return sessionStorage.getItem("hx_session_id") || "anon";
    } catch {
      return "anon";
    }
  };

  const askAssistant = async (
    text: string,
    mode: "chat" | "jd_match"
  ): Promise<void> => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    const baseId = nextId;
    setNextId((n) => n + 2);

    if (mode === "chat") {
      const userTurn: ChatEntry = {
        id: `u-${baseId}`,
        role: "user",
        text: trimmed,
      };
      setMessages((prev) => [...prev, userTurn]);
      setInput("");
    }

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          mode,
          visitorName: visitor.name,
          persona: visitor.persona,
          sessionId: getSessionId(),
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = (await res.json()) as {
        reply?: string;
        provider?: string;
        error?: string;
      };

      if (!res.ok || !json.reply) {
        setError(json.error || "Unable to reach assistant right now.");
      } else if (mode === "chat") {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${baseId + 1}`,
            role: "assistant",
            text: json.reply || "",
            provider: json.provider,
          },
        ]);
      } else {
        setJdResult(json.reply);
        setJdProvider(json.provider || "");
      }
    } catch {
      setError("Network error contacting HEXAGON AI Concierge.");
    } finally {
      setLoading(false);
    }
  };

  const personaCfg = PERSONA_CONFIGS[visitor.persona];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="HEXAGON AI Concierge"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />

      <aside className="hx-glass-strong relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--border-olive)] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line-subtle)] px-6 py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent-olive)]">
              <Sparkles className="h-3.5 w-3.5" />
              HEXAGON AI CONCIERGE
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
              {visitor.name
                ? `${greeting}, ${visitor.name}`
                : `${greeting} — Ask about ${fullName.split(" ")[0]}`}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Grounded on live CV &amp; case studies · Lens: {personaCfg.shortLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close AI Concierge"
            className="rounded-full border border-[var(--line-subtle)] p-2 text-[var(--text-muted)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex gap-2 border-b border-[var(--line-subtle)] px-6 py-3">
          <button
            type="button"
            onClick={() => setTab("chat")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono-tech text-xs transition ${
              tab === "chat"
                ? "bg-[var(--accent-secondary)] text-white"
                : "hx-glass-pill border border-[var(--line-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Samir AI
          </button>
          <button
            type="button"
            onClick={() => setTab("jd")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono-tech text-xs transition ${
              tab === "jd"
                ? "bg-[var(--accent-olive-deep)] text-white"
                : "hx-glass-pill border border-[var(--line-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            JD / Brief Fit Matcher
          </button>
        </div>

        {/* Tab 1: Interactive Q&A */}
        {tab === "chat" && (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Ask anything about {fullName}&apos;s Business Analysis methodology,
                    Product Management outcomes, ISO 27001 accreditation, or QA tooling.
                    Every reply stays strictly grounded in live database records.
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--text-faint)]">
                      Suggested Prompts
                    </p>
                    {STARTER_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void askAssistant(q, "chat")}
                        className="block w-full rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg-chip)] px-4 py-2.5 text-left text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent-olive)] hover:text-[var(--text-primary)]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "ml-6 border-[var(--border-strong)] bg-[var(--accent-secondary)]/18 text-[var(--text-primary)]"
                      : "mr-4 border-[var(--border-olive)] bg-[var(--bg-chip)] text-[var(--text-secondary)]"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider opacity-75">
                    <span>
                      {m.role === "user" ? visitor.name || "You" : "HEXAGON Concierge"}
                    </span>
                    {m.provider && (
                      <span className="text-[var(--accent-olive)]">
                        {m.provider === "ai-gateway" ? "Gemini 2.5" : "Verified Data"}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              ))}

              {loading && (
                <div className="rounded-2xl border border-[var(--border-olive)] bg-[var(--bg-chip)] p-4 font-mono-tech text-xs text-[var(--accent-olive)]">
                  Analyzing portfolio &amp; CV records...
                </div>
              )}

              {error && (
                <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant(input, "chat");
              }}
              className="border-t border-[var(--line-subtle)] px-6 py-4"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about ISO 27001, PayJigawa, QA, or availability..."
                  className="flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent-olive)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-olive-deep)] text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-faint)]">
                <Link
                  href="/cv"
                  onClick={() => onOpenChange(false)}
                  className="inline-flex items-center gap-1 hover:text-[var(--accent-olive)]"
                >
                  <FileText className="h-3 w-3" />
                  Open Full CV
                </Link>
                <a
                  href="#contactScroll"
                  onClick={() => onOpenChange(false)}
                  className="inline-flex items-center gap-1 hover:text-[var(--accent-olive)]"
                >
                  Direct Contact
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </form>
          </>
        )}

        {/* Tab 2: JD / Project Brief Fit Matcher */}
        {tab === "jd" && (
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              Paste a Job Description or project brief below to map {fullName}&apos;s
              verified BA, Product, QA, and ISO 27001 capabilities directly against your
              requirements.
            </p>

            <textarea
              rows={5}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste role responsibilities, required tools (Jira, ISO 27001, UAT), or product goals..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent-olive)] focus:outline-none"
            />

            <button
              type="button"
              disabled={loading || jdText.trim().length < 5}
              onClick={() => void askAssistant(jdText, "jd_match")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-olive-deep)] py-3 font-mono-tech text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading ? "ANALYZING FIT..." : "ANALYZE ROLE / BRIEF FIT"}
            </button>

            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
                {error}
              </p>
            )}

            {jdResult && (
              <div className="space-y-3 rounded-2xl border border-[var(--border-olive)] bg-[var(--bg-chip)] p-4">
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-olive)]">
                  <span>Alignment Report</span>
                  <span>
                    {jdProvider === "ai-gateway" ? "Gemini 2.5" : "Grounded Fit Engine"}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">
                  {jdResult}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onDraftInquiry(
                      `Interested in discussing alignment for:\n${jdText.trim().slice(0, 420)}`
                    );
                    onOpenChange(false);
                    document
                      .getElementById("contactScroll")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-olive)] bg-[var(--accent-olive-wash)] px-4 py-2 font-mono-tech text-[11px] font-medium text-[var(--accent-olive-soft)] transition hover:bg-[var(--accent-olive-deep)] hover:text-white"
                >
                  Draft Inquiry With This Brief
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
