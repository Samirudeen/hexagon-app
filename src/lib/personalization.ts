"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  VisitorEdgeContext,
  VisitorPersona,
  VisitorProfile,
} from "@/types/portfolio";

const VISITOR_STORAGE_KEY = "hx_visitor_profile";
const SESSION_STORAGE_KEY = "hx_session_id";
const VISIT_COUNTED_KEY = "hx_visit_counted";

export interface PersonaConfig {
  id: VisitorPersona;
  shortLabel: string;
  label: string;
  tagline: string;
  recommendedInterest: string;
  recommendedStackCategory: string;
  workKeywords: string[];
}

export const PERSONA_CONFIGS: Record<VisitorPersona, PersonaConfig> = {
  general: {
    id: "general",
    shortLabel: "Explorer",
    label: "General Overview",
    tagline: "Product Strategy, Business Analysis, QA & ISO 27001 Governance",
    recommendedInterest: "",
    recommendedStackCategory: "All",
    workKeywords: [],
  },
  recruiter: {
    id: "recruiter",
    shortLabel: "Hiring",
    label: "Hiring / Recruiter",
    tagline: "Highlighting 4+ yrs Business Analysis, Product Ownership & QA delivery",
    recommendedInterest: "Business Analysis",
    recommendedStackCategory: "Business Analysis",
    workKeywords: ["PayJigawa", "PayKaduna", "ISO", "BA"],
  },
  govtech: {
    id: "govtech",
    shortLabel: "GovTech",
    label: "GovTech & Enterprise",
    tagline: "State revenue platforms, tax digitization & high-adoption IGR systems",
    recommendedInterest: "Product Management",
    recommendedStackCategory: "Project Management",
    workKeywords: ["PayJigawa", "PayKaduna", "PlateauIGR", "BIRS", "IGR"],
  },
  founder: {
    id: "founder",
    shortLabel: "Founder",
    label: "Startup & Product",
    tagline: "0-to-1 product discovery, user adoption strategy & agile execution",
    recommendedInterest: "Product",
    recommendedStackCategory: "Business Process Tools",
    workKeywords: ["Fusion", "Fintech", "Payment"],
  },
  security: {
    id: "security",
    shortLabel: "ISO / QA",
    label: "ISO 27001 & QA Lead",
    tagline: "ISMS accreditation governance, risk controls & automated QA rigor",
    recommendedInterest: "ISO 27001",
    recommendedStackCategory: "Security Governance",
    workKeywords: ["ISO", "27001", "Security", "QA"],
  },
};

export const VALID_PERSONAS = new Set<VisitorPersona>([
  "general",
  "recruiter",
  "govtech",
  "founder",
  "security",
]);

export function sanitizeVisitorName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 32);
}

export function getTimeGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

export interface TimezoneOverlapInfo {
  visitorTime: string;
  hostTime: string;
  diffLabel: string;
  overlapping: boolean;
}

function getTimezoneHourOffsetMinutes(tz: string, date: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const offsetStr = parts.find((p) => p.type === "timeZoneName")?.value || "";
    const match = offsetStr.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
    if (!match) {
      return offsetStr === "GMT" ? 0 : null;
    }
    const sign = match[1] === "-" ? -1 : 1;
    const hrs = Number(match[2] || 0);
    const mins = Number(match[3] || 0);
    return sign * (hrs * 60 + mins);
  } catch {
    return null;
  }
}

export function computeTimezoneOverlap(
  visitorTz: string,
  hostTz: string
): TimezoneOverlapInfo | null {
  if (!visitorTz || !hostTz) return null;
  try {
    const now = new Date();
    const visitorTime = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: visitorTz,
    }).format(now);
    const hostTime = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: hostTz,
    }).format(now);

    const vOff = getTimezoneHourOffsetMinutes(visitorTz, now);
    const hOff = getTimezoneHourOffsetMinutes(hostTz, now);
    const hostHour = Number(hostTime.split(":")[0] || 12);
    const visitorHour = Number(visitorTime.split(":")[0] || 12);
    const overlapping =
      hostHour >= 8 && hostHour <= 19 && visitorHour >= 7 && visitorHour <= 21;

    let diffLabel = "Synced window";
    if (vOff !== null && hOff !== null) {
      const diffHours = Math.round((vOff - hOff) / 6) / 10;
      if (Math.abs(diffHours) < 0.2) {
        diffLabel = "Same timezone as Abuja";
      } else if (diffHours > 0) {
        diffLabel = `+${diffHours}h ahead of Abuja`;
      } else {
        diffLabel = `${diffHours}h vs Abuja`;
      }
    }

    return { visitorTime, hostTime, diffLabel, overlapping };
  } catch {
    return null;
  }
}

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "anon";
  try {
    let sid = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_STORAGE_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function trackInsight(
  eventType: string,
  label: string,
  persona: VisitorPersona
): void {
  if (typeof window === "undefined") return;
  try {
    const sessionId = getOrCreateSessionId();
    void fetch("/api/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        sessionId,
        eventType,
        label: label.slice(0, 80),
        persona,
      }),
    }).catch(() => undefined);
  } catch {
    // non-blocking telemetry
  }
}

const DEFAULT_VISITOR: VisitorProfile = {
  name: "",
  persona: "general",
  visitCount: 1,
  lastWorkId: null,
  lastCategory: null,
  dismissedWelcome: false,
};

function saveVisitorToStorage(next: VisitorProfile): void {
  try {
    localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function usePersonalization(
  edgeContext: VisitorEdgeContext,
  hostTimezone: string
) {
  const [visitor, setVisitor] = useState<VisitorProfile>(DEFAULT_VISITOR);
  const [hydrated, setHydrated] = useState(false);
  const [greeting, setGreeting] = useState("Welcome");
  const [overlap, setOverlap] = useState<TimezoneOverlapInfo | null>(null);

  useEffect(() => {
    let loaded = { ...DEFAULT_VISITOR };
    try {
      const raw = localStorage.getItem(VISITOR_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VisitorProfile>;
        loaded = {
          name: sanitizeVisitorName(parsed.name || ""),
          persona:
            parsed.persona && VALID_PERSONAS.has(parsed.persona)
              ? parsed.persona
              : "general",
          visitCount:
            typeof parsed.visitCount === "number" && parsed.visitCount >= 1
              ? Math.floor(parsed.visitCount)
              : 1,
          lastWorkId:
            typeof parsed.lastWorkId === "number" ? parsed.lastWorkId : null,
          lastCategory:
            typeof parsed.lastCategory === "string"
              ? parsed.lastCategory.slice(0, 60)
              : null,
          dismissedWelcome: Boolean(parsed.dismissedWelcome),
        };
      }
    } catch {
      // ignore invalid stored profile
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const urlName = sanitizeVisitorName(
        params.get("name") || params.get("visitor") || ""
      );
      const urlFor = (params.get("for") || params.get("persona") || "")
        .trim()
        .toLowerCase() as VisitorPersona;

      if (urlName) {
        loaded.name = urlName;
        loaded.dismissedWelcome = true;
      }
      if (urlFor && VALID_PERSONAS.has(urlFor)) {
        loaded.persona = urlFor;
      }
    } catch {
      // ignore query parsing errors
    }

    try {
      if (!sessionStorage.getItem(VISIT_COUNTED_KEY)) {
        if (localStorage.getItem(VISITOR_STORAGE_KEY)) {
          loaded.visitCount = loaded.visitCount + 1;
        }
        sessionStorage.setItem(VISIT_COUNTED_KEY, "1");
        saveVisitorToStorage(loaded);
      }
    } catch {
      // ignore storage errors
    }

    let browserTz = "";
    let localHour = new Date().getHours();
    try {
      browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const activeTz = edgeContext.timezone || browserTz || hostTimezone || "UTC";
      const hourStr = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hour12: false,
        timeZone: activeTz,
      }).format(new Date());
      localHour = Number(hourStr);
      const nextOverlap = computeTimezoneOverlap(
        activeTz,
        hostTimezone || "Africa/Lagos"
      );
      queueMicrotask(() => {
        setVisitor(loaded);
        setGreeting(getTimeGreeting(Number.isNaN(localHour) ? 12 : localHour));
        setOverlap(nextOverlap);
        setHydrated(true);
      });
    } catch {
      queueMicrotask(() => {
        setVisitor(loaded);
        setGreeting(getTimeGreeting(localHour));
        setHydrated(true);
      });
    }
  }, [edgeContext.timezone, hostTimezone]);

  const updateVisitor = useCallback(
    (updater: (prev: VisitorProfile) => VisitorProfile) => {
      setVisitor((prev) => {
        const next = updater(prev);
        saveVisitorToStorage(next);
        return next;
      });
    },
    []
  );

  const setVisitorName = useCallback(
    (rawName: string) => {
      const clean = sanitizeVisitorName(rawName);
      updateVisitor((prev) => ({
        ...prev,
        name: clean,
        dismissedWelcome: true,
      }));
    },
    [updateVisitor]
  );

  const setPersona = useCallback(
    (persona: VisitorPersona) => {
      const valid: VisitorPersona = VALID_PERSONAS.has(persona) ? persona : "general";
      updateVisitor((prev) => ({
        ...prev,
        persona: valid,
      }));
      trackInsight("persona_select", PERSONA_CONFIGS[valid].label, valid);
    },
    [updateVisitor]
  );

  const recordWorkView = useCallback(
    (workId: number, workTitle: string) => {
      updateVisitor((prev) => {
        trackInsight("work_open", workTitle, prev.persona);
        return { ...prev, lastWorkId: workId };
      });
    },
    [updateVisitor]
  );

  const recordCategoryInterest = useCallback(
    (category: string) => {
      updateVisitor((prev) => {
        trackInsight("stack_filter", category, prev.persona);
        return { ...prev, lastCategory: category.slice(0, 60) };
      });
    },
    [updateVisitor]
  );

  const dismissWelcome = useCallback(() => {
    updateVisitor((prev) => ({ ...prev, dismissedWelcome: true }));
  }, [updateVisitor]);

  const resetVisitor = useCallback(() => {
    const fresh: VisitorProfile = { ...DEFAULT_VISITOR, dismissedWelcome: false };
    saveVisitorToStorage(fresh);
    setVisitor(fresh);
  }, []);

  return {
    visitor,
    hydrated,
    greeting,
    overlap,
    personaConfig: PERSONA_CONFIGS[visitor.persona],
    setVisitorName,
    setPersona,
    recordWorkView,
    recordCategoryInterest,
    dismissWelcome,
    resetVisitor,
  };
}
