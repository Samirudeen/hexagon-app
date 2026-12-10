"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("admin@hexagon.studio");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
      } else {
        onSuccess();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hx-grid-bg flex min-h-screen items-center justify-center bg-[#06050A] px-5 py-12">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.22),transparent_60%)]" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#C084FC]/30 bg-[#0B0914]/95 p-8 shadow-[0_24px_90px_rgba(124,58,237,0.25)] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-[#C084FC]">
            <Sparkles className="h-4 w-4" />
            HEXAGON CMS
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-white/60 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold text-white">
          Content Portal
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Sign in to manage portfolio projects, CV history, theme settings, and client
          inquiries.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-3 text-sm text-white outline-none focus:border-[#C084FC]"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-3 text-sm text-white outline-none focus:border-[#C084FC]"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] py-3.5 font-mono-tech text-xs font-semibold tracking-[0.18em] text-white shadow-[0_0_24px_rgba(192,132,252,0.3)] transition hover:brightness-110 disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "SIGNING IN..." : "SIGN IN TO STUDIO"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-white/55">
          <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#C084FC]">
            Default Demo Credentials
          </p>
          <p className="mt-1">
            Email: <span className="text-white/85">admin@hexagon.studio</span> · Password:{" "}
            <span className="text-white/85">admin1234</span>
          </p>
        </div>
      </div>
    </div>
  );
}
