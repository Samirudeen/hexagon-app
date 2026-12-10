"use client";

import { useCallback, useEffect, useState } from "react";
import type { ContactMessage, PortfolioData } from "@/types/portfolio";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export function AdminPortalShell() {
  const [status, setStatus] = useState<"loading" | "guest" | "ready">("loading");
  const [adminEmail, setAdminEmail] = useState("");
  const [data, setData] = useState<PortfolioData | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const fetchWorkspace = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const me = (await meRes.json()) as { authenticated: boolean; email?: string };
      if (!me.authenticated) {
        setStatus("guest");
        return;
      }

      const [portRes, msgRes] = await Promise.all([
        fetch("/api/portfolio", { cache: "no-store" }),
        fetch("/api/messages", { cache: "no-store" }),
      ]);

      if (!portRes.ok || !msgRes.ok) {
        setStatus("guest");
        return;
      }

      const portData = (await portRes.json()) as PortfolioData;
      const msgData = (await msgRes.json()) as { messages: ContactMessage[] };

      setAdminEmail(me.email || "admin@hexagon.studio");
      setData(portData);
      setMessages(msgData.messages || []);
      setStatus("ready");
    } catch {
      setStatus("guest");
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-surface", "dark");
    document.documentElement.style.colorScheme = "dark";
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await fetchWorkspace();
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchWorkspace]);

  const handleLoginSuccess = async () => {
    setStatus("loading");
    await fetchWorkspace();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    setMessages([]);
    setStatus("guest");
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#06050A] font-mono-tech text-xs tracking-[0.2em] text-[#C084FC]">
        LOADING HEXAGON STUDIO...
      </div>
    );
  }

  if (status === "guest" || !data) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  return (
    <AdminDashboard
      initialData={data}
      initialMessages={messages}
      adminEmail={adminEmail}
      onLogout={handleLogout}
    />
  );
}
