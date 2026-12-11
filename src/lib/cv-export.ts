import type { PortfolioData, SiteProfile, SocialLink } from "@/types/portfolio";
import { escapeVCardValue, sanitizeHttpUrl } from "@/lib/security";

export function buildVCard(profile: SiteProfile, socials: SocialLink[]): string {
  const parts = profile.fullName.trim().split(/\s+/);
  const first = escapeVCardValue(parts[0] || profile.fullName);
  const last = escapeVCardValue(parts.slice(1).join(" "));
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first};;;`,
    `FN:${escapeVCardValue(profile.fullName)}`,
    `ORG:${escapeVCardValue(profile.displayName || "HEXAGON")}`,
    `TITLE:${escapeVCardValue(profile.title)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCardValue(profile.email)}`,
  ];
  if (profile.phone) {
    const primaryPhone = profile.phone.split("/")[0]?.trim();
    if (primaryPhone) {
      lines.push(`TEL;TYPE=CELL:${escapeVCardValue(primaryPhone)}`);
    }
  }
  if (profile.location) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(profile.location)};;;;`);
  }
  for (const s of socials) {
    const safeUrl = sanitizeHttpUrl(s.url);
    if (safeUrl && safeUrl.startsWith("http")) {
      lines.push(`URL:${escapeVCardValue(safeUrl)}`);
    }
  }
  if (profile.heroBio) {
    lines.push(`NOTE:${escapeVCardValue(profile.heroBio)}`);
  }
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export function downloadVCard(profile: SiteProfile, socials: SocialLink[]): void {
  const content = buildVCard(profile, socials);
  const blob = new Blob([content], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const slug = profile.fullName.trim().replace(/[^a-zA-Z0-9]+/g, "_") || "Contact";
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug}.vcf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildAtsPlainText(data: PortfolioData): string {
  const { profile, experiences, education, certifications, tech, works, awards, socials } =
    data;
  const lines: string[] = [];

  lines.push(profile.fullName.toUpperCase());
  lines.push(profile.title);
  lines.push(
    [profile.email, profile.phone, profile.location].filter(Boolean).join(" | ")
  );
  if (socials.length > 0) {
    lines.push(socials.map((s) => `${s.platform}: ${s.url}`).join(" | "));
  }
  lines.push("");

  if (profile.cvSummary) {
    lines.push("EXECUTIVE SUMMARY");
    lines.push(profile.cvSummary);
    lines.push("");
  }

  if (experiences.length > 0) {
    lines.push("WORK EXPERIENCE");
    for (const exp of experiences) {
      lines.push(
        `${exp.role} | ${exp.company} | ${exp.period}${exp.location ? ` (${exp.location})` : ""}`
      );
      if (exp.description) lines.push(exp.description);
      for (const h of exp.highlights) {
        lines.push(`- ${h}`);
      }
      lines.push("");
    }
  }

  if (tech.length > 0) {
    lines.push("CORE COMPETENCIES & TOOLS");
    lines.push(tech.map((t) => `${t.name} (${t.category})`).join(", "));
    lines.push("");
  }

  if (works.length > 0) {
    lines.push("KEY PROJECTS");
    for (const w of works) {
      lines.push(`- ${w.title} (${w.year}, ${w.category}): ${w.summary}`);
    }
    lines.push("");
  }

  if (education.length > 0) {
    lines.push("EDUCATION");
    for (const edu of education) {
      lines.push(
        `- ${edu.degree} — ${edu.institution}, ${edu.location} (${edu.period})`
      );
      if (edu.description) lines.push(`  ${edu.description}`);
    }
    lines.push("");
  }

  if (certifications.length > 0) {
    lines.push("CERTIFICATIONS");
    for (const c of certifications) {
      lines.push(`- ${c.name} (${c.issuer}, ${c.year})`);
    }
    lines.push("");
  }

  if (awards.length > 0) {
    lines.push("HONORS & RECOGNITION");
    for (const a of awards) {
      lines.push(`- ${a.platform}: ${a.countLabel}`);
    }
    lines.push("");
  }

  if (profile.languages.length > 0) {
    lines.push(`LANGUAGES: ${profile.languages.join(", ")}`);
  }

  return lines.join("\n").trim();
}
