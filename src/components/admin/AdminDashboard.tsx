"use client";

import { useState } from "react";
import Link from "next/link";
import { safeMailtoHref } from "@/lib/security";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  User,
  Users,
  Wrench,
} from "lucide-react";
import type {
  CollectionName,
  ContactMessage,
  PortfolioData,
  SectionVisibility,
  SurfaceMode,
  ThemePreset,
  VisitorInsightSummary,
  VisitorPersona,
} from "@/types/portfolio";
import { CollectionManager, type FieldSchema } from "./CollectionManager";
import { ImageUploader } from "./ImageUploader";

type NavId =
  | "overview"
  | "profile"
  | "media"
  | "visibility"
  | "works"
  | "featured"
  | "services"
  | "process"
  | "cv"
  | "tech"
  | "brands"
  | "awards"
  | "testimonials"
  | "pricing"
  | "faqs"
  | "contact"
  | "inbox"
  | "intelligence"
  | "security";

const COLLECTION_SCHEMAS: Record<
  CollectionName,
  {
    title: string;
    description: string;
    fields: FieldSchema[];
    getSummary: (item: Record<string, unknown>) => {
      heading: string;
      subheading?: string;
      badge?: string;
      thumb?: string;
    };
  }
> = {
  works: {
    title: "Selected Works",
    description: "Manage portfolio projects, case studies, tags, and visuals.",
    fields: [
      { key: "title", label: "Project Title", type: "text", required: true },
      { key: "year", label: "Year", type: "text", defaultValue: "2026", required: true },
      { key: "category", label: "Category", type: "text", required: true },
      { key: "tags", label: "Tag Pills", type: "lines" },
      { key: "imageUrl", label: "Cover Image", type: "image" },
      { key: "summary", label: "Short Summary", type: "textarea" },
      { key: "caseStudy", label: "Full Case Study", type: "textarea" },
      { key: "liveUrl", label: "Live URL", type: "text" },
      { key: "repoUrl", label: "Repository URL", type: "text" },
      { key: "featured", label: "Highlight as Featured Work", type: "boolean" },
    ],
    getSummary: (i) => ({
      heading: String(i.title),
      subheading: `${String(i.category)} — ${String(i.summary ?? "")}`,
      badge: String(i.year),
      thumb: String(i.imageUrl ?? ""),
    }),
  },
  featured: {
    title: "Featured Highlights",
    description: "Manage the 2-column featured templates/highlights slider.",
    fields: [
      { key: "tag", label: "Category Tag", type: "text", required: true },
      { key: "title", label: "Title", type: "text", required: true },
      { key: "priceOrBadge", label: "Price or Badge", type: "text" },
      { key: "imageUrl", label: "Preview Image", type: "image" },
      { key: "linkUrl", label: "Link URL", type: "text", defaultValue: "#workScroll" },
    ],
    getSummary: (i) => ({
      heading: String(i.title),
      subheading: String(i.tag),
      badge: String(i.priceOrBadge ?? ""),
      thumb: String(i.imageUrl ?? ""),
    }),
  },
  services: {
    title: "Services",
    description: "Manage your service pillars, deliverables, and visual slots.",
    fields: [
      { key: "title", label: "Service Title", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "deliverables", label: "Deliverables", type: "lines" },
      { key: "imageUrl", label: "Main Visual", type: "image" },
      { key: "bgImageUrl", label: "Background Image", type: "image" },
      { key: "miniImageUrl", label: "Mini Preview Image", type: "image" },
    ],
    getSummary: (i) => ({
      heading: String(i.title),
      subheading: String(i.description ?? ""),
      thumb: String(i.imageUrl ?? ""),
    }),
  },
  process: {
    title: "The Process",
    description: "Manage workflow steps (S1, S2, S3).",
    fields: [
      { key: "code", label: "Step Code (e.g. S1)", type: "text", required: true },
      { key: "title", label: "Step Title", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "iconUrl", label: "Icon / Visual", type: "image" },
    ],
    getSummary: (i) => ({
      heading: String(i.title),
      subheading: String(i.description ?? ""),
      badge: String(i.code),
      thumb: String(i.iconUrl ?? ""),
    }),
  },
  experiences: {
    title: "Work Experience",
    description: "Manage career roles shown in About & Printable CV.",
    fields: [
      { key: "role", label: "Role / Position", type: "text", required: true },
      { key: "company", label: "Company / Studio", type: "text", required: true },
      { key: "period", label: "Period (e.g. 2024 – Present)", type: "text", required: true },
      { key: "location", label: "Location", type: "text" },
      { key: "description", label: "Summary", type: "textarea" },
      { key: "highlights", label: "Key Achievements / Bullets", type: "lines" },
    ],
    getSummary: (i) => ({
      heading: `${String(i.role)} @ ${String(i.company)}`,
      subheading: String(i.location ?? ""),
      badge: String(i.period),
    }),
  },
  education: {
    title: "Education",
    description: "Manage degrees and academic background.",
    fields: [
      { key: "degree", label: "Degree / Program", type: "text", required: true },
      { key: "institution", label: "Institution", type: "text", required: true },
      { key: "period", label: "Period", type: "text", required: true },
      { key: "location", label: "Location", type: "text" },
      { key: "description", label: "Details / Honors", type: "textarea" },
    ],
    getSummary: (i) => ({
      heading: String(i.degree),
      subheading: String(i.institution),
      badge: String(i.period),
    }),
  },
  certifications: {
    title: "Certifications",
    description: "Manage professional credentials and licenses.",
    fields: [
      { key: "name", label: "Certification Name", type: "text", required: true },
      { key: "issuer", label: "Issuing Body", type: "text", required: true },
      { key: "year", label: "Year", type: "text", required: true },
      { key: "credentialUrl", label: "Verification URL", type: "text" },
    ],
    getSummary: (i) => ({
      heading: String(i.name),
      subheading: String(i.issuer),
      badge: String(i.year),
    }),
  },
  tech: {
    title: "Tech Stack",
    description: "Manage skills, proficiency levels, and marquee strips.",
    fields: [
      { key: "name", label: "Tool / Technology Name", type: "text", required: true },
      { key: "proficiency", label: "Proficiency (%)", type: "slider" },
      { key: "category", label: "Category", type: "text" },
      { key: "iconUrl", label: "Badge Icon", type: "image" },
    ],
    getSummary: (i) => ({
      heading: String(i.name),
      subheading: String(i.category ?? ""),
      badge: `${String(i.proficiency)}%`,
    }),
  },
  brands: {
    title: "Brands & Partners",
    description: "Manage partner names and optional logo images.",
    fields: [
      { key: "name", label: "Brand Name", type: "text", required: true },
      { key: "logoUrl", label: "Logo Image (optional)", type: "image" },
      { key: "linkUrl", label: "Website URL", type: "text", defaultValue: "#" },
    ],
    getSummary: (i) => ({
      heading: String(i.name),
      subheading: String(i.linkUrl ?? ""),
      thumb: String(i.logoUrl ?? ""),
    }),
  },
  awards: {
    title: "Awards & Honors",
    description: "Manage award platforms, counts, and showcase cards.",
    fields: [
      { key: "platform", label: "Platform / Honor", type: "text", required: true },
      { key: "countLabel", label: "Count Label (e.g. x14)", type: "text" },
      { key: "year", label: "Year", type: "text", defaultValue: "2026" },
      { key: "imageUrl", label: "Showcase Card Image", type: "image" },
    ],
    getSummary: (i) => ({
      heading: String(i.platform),
      subheading: `Year ${String(i.year ?? "")}`,
      badge: String(i.countLabel ?? ""),
      thumb: String(i.imageUrl ?? ""),
    }),
  },
  testimonials: {
    title: "Testimonials",
    description: "Manage founder and client quotes.",
    fields: [
      { key: "authorName", label: "Author Name", type: "text", required: true },
      { key: "authorTitle", label: "Role & Company", type: "text", required: true },
      { key: "quote", label: "Quote", type: "textarea", required: true },
      { key: "avatarUrl", label: "Avatar Image", type: "image" },
    ],
    getSummary: (i) => ({
      heading: String(i.authorName),
      subheading: String(i.authorTitle),
      thumb: String(i.avatarUrl ?? ""),
    }),
  },
  metrics: {
    title: "Impact Metrics",
    description: "Manage animated counters below testimonials.",
    fields: [
      { key: "label", label: "Metric Label", type: "text", required: true },
      { key: "valueNumber", label: "Target Number", type: "number", required: true },
      { key: "suffix", label: "Suffix (+, %, etc.)", type: "text", defaultValue: "+" },
      { key: "subtitle", label: "Subtitle", type: "text" },
    ],
    getSummary: (i) => ({
      heading: String(i.label),
      subheading: String(i.subtitle ?? ""),
      badge: `${String(i.valueNumber)}${String(i.suffix ?? "")}`,
    }),
  },
  pricing: {
    title: "Pricing Plans",
    description: "Manage monthly and annual service packages.",
    fields: [
      {
        key: "billingCycle",
        label: "Billing Cycle",
        type: "select",
        options: [
          { value: "monthly", label: "Monthly" },
          { value: "annual", label: "Annual" },
        ],
      },
      { key: "name", label: "Plan Name", type: "text", required: true },
      { key: "price", label: "Display Price", type: "text", required: true },
      { key: "periodLabel", label: "Period Label", type: "text", defaultValue: "/month" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "features", label: "Included Features", type: "lines" },
      { key: "ctaLabel", label: "Button Text", type: "text", defaultValue: "CHOOSE THIS PLAN" },
      { key: "isFeatured", label: "Highlight as Featured Plan", type: "boolean" },
    ],
    getSummary: (i) => ({
      heading: `${String(i.name)} (${String(i.billingCycle)})`,
      subheading: String(i.description ?? ""),
      badge: `${String(i.price)} ${String(i.periodLabel ?? "")}`,
    }),
  },
  faqs: {
    title: "Frequently Asked Questions",
    description: "Manage accordion questions and answers.",
    fields: [
      { key: "question", label: "Question", type: "text", required: true },
      { key: "answer", label: "Answer", type: "textarea", required: true },
    ],
    getSummary: (i) => ({
      heading: String(i.question),
      subheading: String(i.answer ?? ""),
    }),
  },
  socials: {
    title: "Social Links",
    description: "Manage external social profiles shown in Menu, CV, and Footer.",
    fields: [
      { key: "platform", label: "Platform Name", type: "text", required: true },
      { key: "url", label: "Profile URL", type: "text", required: true },
    ],
    getSummary: (i) => ({
      heading: String(i.platform),
      subheading: String(i.url),
    }),
  },
};

export function AdminDashboard({
  initialData,
  initialMessages,
  adminEmail,
  onLogout,
}: {
  initialData: PortfolioData;
  initialMessages: ContactMessage[];
  adminEmail: string;
  onLogout: () => void;
}) {
  const [data, setData] = useState<PortfolioData>(initialData);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [activeNav, setActiveNav] = useState<NavId>("overview");
  const [cvSubTab, setCvSubTab] = useState<"experiences" | "education" | "certifications">(
    "experiences"
  );
  const [tesSubTab, setTesSubTab] = useState<"testimonials" | "metrics">("testimonials");
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingMediaKey, setSavingMediaKey] = useState<string | null>(null);

  // Security & Intelligence state
  const [currentEmail, setCurrentEmail] = useState(adminEmail);
  const [secEmail, setSecEmail] = useState(adminEmail);
  const [secCurrentPw, setSecCurrentPw] = useState("");
  const [secNewPw, setSecNewPw] = useState("");
  const [vipName, setVipName] = useState("");
  const [vipPersona, setVipPersona] = useState<VisitorPersona>("recruiter");
  const [insights, setInsights] = useState<VisitorInsightSummary | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const loadInsights = async () => {
    setLoadingInsights(true);
    try {
      const res = await fetch("/api/insights", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as VisitorInsightSummary;
        setInsights(json);
      } else {
        showToast("Failed to load visitor insights.", true);
      }
    } catch {
      showToast("Network error loading visitor insights.", true);
    } finally {
      setLoadingInsights(false);
    }
  };

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const saveSetting = async (
    key: "profile" | "sectionVisibility" | "awardsMeta" | "contactOptions",
    value: unknown
  ) => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const json = (await res.json()) as { data?: PortfolioData; error?: string };
      if (!res.ok || !json.data) {
        showToast(json.error || "Failed to save settings.", true);
      } else {
        setData(json.data);
        showToast("Saved to PostgreSQL database.");
      }
    } catch {
      showToast("Network error saving settings.", true);
    } finally {
      setSavingSettings(false);
    }
  };

  const updateCollectionState = (
    collection: CollectionName,
    items: Array<Record<string, unknown> & { id: number }>
  ) => {
    setData((prev) => ({ ...prev, [collection]: items }));
  };

  const saveMediaItem = async (
    collection: CollectionName,
    item: Record<string, unknown> & { id: number },
    keyLabel: string
  ) => {
    setSavingMediaKey(`${collection}-${item.id}`);
    try {
      const res = await fetch(`/api/cms/${collection}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const json = (await res.json()) as {
        items?: Array<Record<string, unknown> & { id: number }>;
        error?: string;
      };
      if (!res.ok || !json.items) {
        showToast(json.error || `Failed to save ${keyLabel}.`, true);
      } else {
        updateCollectionState(collection, json.items);
        showToast(`${keyLabel} updated in PostgreSQL.`);
      }
    } catch {
      showToast(`Network error saving ${keyLabel}.`, true);
    } finally {
      setSavingMediaKey(null);
    }
  };

  const renderCollection = (collection: CollectionName) => {
    const schema = COLLECTION_SCHEMAS[collection];
    return (
      <CollectionManager
        key={collection}
        collection={collection}
        title={schema.title}
        description={schema.description}
        items={data[collection] as unknown as Array<Record<string, unknown> & { id: number }>}
        fields={schema.fields}
        getSummary={schema.getSummary}
        onChanged={(items) => updateCollectionState(collection, items)}
        onToast={showToast}
      />
    );
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    try {
      const res = await fetch(`/api/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
        );
      }
    } catch {
      showToast("Failed to update message.", true);
    }
  };

  const removeMessage = async (id: number) => {
    if (!confirm("Delete this inquiry?")) return;
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        showToast("Message deleted.");
      }
    } catch {
      showToast("Failed to delete message.", true);
    }
  };

  const handleResetDemo = async () => {
    if (
      !confirm(
        "Reset all portfolio & CV content to the default Hexagon demo dataset? (Messages and your login password are kept.)"
      )
    ) {
      return;
    }
    const res = await fetch("/api/cms/backup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    const json = (await res.json()) as { data?: PortfolioData; error?: string };
    if (res.ok && json.data) {
      setData(json.data);
      showToast("Demo content restored.");
    } else {
      showToast(json.error || "Reset failed.", true);
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const snapshot = JSON.parse(text) as Partial<PortfolioData>;
      const res = await fetch("/api/cms/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snapshot }),
      });
      const json = (await res.json()) as { data?: PortfolioData; error?: string };
      if (res.ok && json.data) {
        setData(json.data);
        showToast("Backup snapshot imported.");
      } else {
        showToast(json.error || "Import failed.", true);
      }
    } catch {
      showToast("Invalid JSON backup file.", true);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: secCurrentPw,
        newEmail: secEmail,
        newPassword: secNewPw,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; email?: string; error?: string };
    if (!res.ok) {
      showToast(json.error || "Failed to update credentials.", true);
    } else {
      setCurrentEmail(json.email || secEmail);
      setSecCurrentPw("");
      setSecNewPw("");
      showToast("Admin credentials updated.");
    }
  };

  const navItems: { id: NavId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "profile", label: "Profile, Hero & Theme", icon: <User className="h-4 w-4" /> },
    { id: "media", label: "Media & Backgrounds", icon: <ImageIcon className="h-4 w-4" /> },
    { id: "visibility", label: "Section Visibility", icon: <Eye className="h-4 w-4" /> },
    { id: "works", label: "Selected Works", icon: <FolderKanban className="h-4 w-4" /> },
    { id: "featured", label: "Featured Highlights", icon: <Sparkles className="h-4 w-4" /> },
    { id: "services", label: "Services", icon: <Layers className="h-4 w-4" /> },
    { id: "process", label: "The Process", icon: <Settings className="h-4 w-4" /> },
    { id: "cv", label: "CV: Exp, Edu & Certs", icon: <Briefcase className="h-4 w-4" /> },
    { id: "tech", label: "Tech Stack", icon: <Wrench className="h-4 w-4" /> },
    { id: "brands", label: "Brands & Partners", icon: <Tag className="h-4 w-4" /> },
    { id: "awards", label: "Awards", icon: <Award className="h-4 w-4" /> },
    {
      id: "testimonials",
      label: "Testimonials & Metrics",
      icon: <MessageSquareQuote className="h-4 w-4" />,
    },
    { id: "pricing", label: "Pricing Plans", icon: <Tag className="h-4 w-4" /> },
    { id: "faqs", label: "FAQs", icon: <HelpCircle className="h-4 w-4" /> },
    { id: "contact", label: "Socials & Contact Form", icon: <Mail className="h-4 w-4" /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount,
    },
    {
      id: "intelligence",
      label: "Visitor Intelligence & VIP",
      icon: <Users className="h-4 w-4" />,
    },
    { id: "security", label: "Security & Backup", icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  const visibilityKeys: { key: keyof SectionVisibility; label: string }[] = [
    { key: "works", label: "Selected Works Showcase" },
    { key: "featured", label: "Featured Highlights Slider" },
    { key: "services", label: "Services Interactive Section" },
    { key: "process", label: "The Process (S1–S3)" },
    { key: "aboutCv", label: "About Me & CV Tabs" },
    { key: "techStack", label: "Tech Stack Marquee" },
    { key: "brands", label: "Brands & Partners Grid" },
    { key: "awards", label: "Awards & Showcase Cards" },
    { key: "testimonials", label: "Testimonials & Metrics" },
    { key: "pricing", label: "Pricing Plans (Monthly/Annual)" },
    { key: "faq", label: "FAQ Accordion" },
    { key: "contact", label: "Contact CTA Form" },
  ];

  return (
    <div className="min-h-screen bg-[#06050A] text-[#F5F3FF]">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm shadow-2xl backdrop-blur-xl ${
            toast.isError
              ? "border-rose-500/40 bg-rose-950/90 text-rose-100"
              : "border-[#C084FC]/50 bg-[#150E26]/95 text-[#E9D5FF]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-[#C084FC]" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080610]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C084FC]/40 bg-[#140E24] font-mono-tech text-xs font-bold text-[#C084FC]">
              {data.profile.monogram}
            </div>
            <div>
              <p className="font-display text-base font-bold text-white">
                {data.profile.displayName} CMS STUDIO
              </p>
              <p className="font-mono-tech text-[11px] text-white/50">
                Signed in as {currentEmail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 font-mono-tech text-xs text-white/85 transition hover:border-[#C084FC]"
            >
              LIVE SITE
              <ExternalLink className="h-3.5 w-3.5 text-[#C084FC]" />
            </Link>
            <Link
              href="/cv"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 font-mono-tech text-xs text-white/85 transition hover:border-[#C084FC]"
            >
              <FileText className="h-3.5 w-3.5 text-[#C084FC]" />
              PRINT CV
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 font-mono-tech text-xs text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              LOGOUT
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-7 sm:px-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="sticky top-24 space-y-1 rounded-3xl border border-white/10 bg-[#0B0914] p-3">
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    if (item.id === "intelligence" && !insights) {
                      void loadInsights();
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-sm transition ${
                    active
                      ? "bg-gradient-to-r from-[#7C3AED]/30 to-[#C084FC]/15 font-medium text-white border border-[#C084FC]/40"
                      : "text-white/65 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={active ? "text-[#C084FC]" : "text-white/45"}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-[#C084FC] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#06050A]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Workspace */}
        <main className="min-w-0 rounded-3xl border border-white/10 bg-[#0B0914] p-6 sm:p-8 lg:col-span-9">
          {activeNav === "overview" && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold text-white">
                  Studio Overview
                </h1>
                <p className="mt-1 text-sm text-white/60">
                  All changes saved here persist immediately to PostgreSQL and reflect live on{" "}
                  <Link href="/" className="text-[#C084FC] underline">
                    /
                  </Link>{" "}
                  and{" "}
                  <Link href="/cv" className="text-[#C084FC] underline">
                    /cv
                  </Link>
                  .
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Works", count: data.works.length, nav: "works" as NavId },
                  {
                    label: "CV Roles",
                    count: data.experiences.length,
                    nav: "cv" as NavId,
                  },
                  {
                    label: "Tech Stack",
                    count: data.tech.length,
                    nav: "tech" as NavId,
                  },
                  {
                    label: "Unread Inquiries",
                    count: unreadCount,
                    nav: "inbox" as NavId,
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveNav(stat.nav)}
                    className="rounded-2xl border border-white/10 bg-[#110D1F] p-5 text-left transition hover:border-[#C084FC]"
                  >
                    <p className="font-mono-tech text-xs uppercase tracking-wider text-white/50">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-4xl font-bold text-[#C084FC]">
                      {stat.count}
                    </p>
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Recent Inquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav("inbox")}
                    className="font-mono-tech text-xs text-[#C084FC] hover:underline"
                  >
                    OPEN INBOX →
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {messages.slice(0, 3).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium text-white">
                          {m.name}{" "}
                          <span className="text-xs text-white/50">({m.email})</span>
                        </p>
                        <span className="font-mono-tech text-[11px] text-[#C084FC]">
                          {m.interest || "General"} · {m.budget || "N/A"}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-white/65">
                        {m.details}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeNav === "profile" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveSetting("profile", data.profile);
              }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Profile, Hero &amp; Theme
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Controls hero headline, contact details, portrait, CV summary,
                    default surface mode (Light / Gray / Dark / System), and accent
                    palette.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-6 py-2.5 font-mono-tech text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingSettings ? "SAVING..." : "SAVE PROFILE"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Hero Display Brand (e.g. HEXAGON)
                  </label>
                  <input
                    type="text"
                    value={data.profile.displayName}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, displayName: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    2-Letter Monogram
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={data.profile.monogram}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, monogram: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={data.profile.fullName}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, fullName: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Headline Title
                  </label>
                  <input
                    type="text"
                    value={data.profile.title}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, title: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={data.profile.email}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, email: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={data.profile.phone}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, phone: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Location
                  </label>
                  <input
                    type="text"
                    value={data.profile.location}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, location: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Header Clock Timezone (IANA, e.g. UTC, America/New_York)
                  </label>
                  <input
                    type="text"
                    value={data.profile.timezone}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, timezone: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Availability Text
                  </label>
                  <input
                    type="text"
                    value={data.profile.availabilityText}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, availabilityText: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Theme Accent Preset
                  </label>
                  <select
                    value={data.profile.themePreset}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: {
                          ...d.profile,
                          themePreset: e.target.value as ThemePreset,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  >
                    <option value="lilac">Lilac Neon (Default)</option>
                    <option value="amethyst">Royal Amethyst</option>
                    <option value="orchid">Orchid Glow</option>
                    <option value="ultraviolet">Ultraviolet</option>
                    <option value="olive">Olive Obsidian</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                    Default Surface Mode (Grainy Texture)
                  </label>
                  <select
                    value={data.profile.surfaceMode || "dark"}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        profile: {
                          ...d.profile,
                          surfaceMode: e.target.value as SurfaceMode,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  >
                    <option value="dark">Dark — Obsidian Grain (Default)</option>
                    <option value="gray">Gray — Architectural Slate Grain</option>
                    <option value="light">Light — Warm Paper Grain</option>
                    <option value="system">System — Secondary Auto (OS Preference)</option>
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#120E20] px-4 py-3">
                <span className="text-sm text-white/85">
                  Show pulsing green/lilac availability dot
                </span>
                <input
                  type="checkbox"
                  checked={data.profile.availabilityEnabled}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, availabilityEnabled: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-[#C084FC]"
                />
              </label>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                  Hero Role List (one per line)
                </label>
                <textarea
                  rows={3}
                  value={data.profile.roles.join("\n")}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: {
                        ...d.profile,
                        roles: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                  Hero Bio
                </label>
                <textarea
                  rows={3}
                  value={data.profile.heroBio}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, heroBio: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                  About Section Statement (Scroll Reveal)
                </label>
                <textarea
                  rows={3}
                  value={data.profile.aboutBio}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, aboutBio: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                  Executive CV Summary
                </label>
                <textarea
                  rows={3}
                  value={data.profile.cvSummary}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, cvSummary: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                  Languages (one per line)
                </label>
                <textarea
                  rows={2}
                  value={data.profile.languages.join("\n")}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      profile: {
                        ...d.profile,
                        languages: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <ImageUploader
                  label="About Portrait Image"
                  value={data.profile.portraitUrl}
                  onChange={(url) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, portraitUrl: url },
                    }))
                  }
                />
                <ImageUploader
                  label="Optional Hero Backdrop Image (leave blank for animated violet corridor)"
                  value={data.profile.heroMediaUrl}
                  onChange={(url) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, heroMediaUrl: url },
                    }))
                  }
                />
              </div>
            </form>
          )}

          {activeNav === "media" && (
            <div className="space-y-10">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Media &amp; Backgrounds
                </h2>
                <p className="mt-1 text-sm text-white/60">
                  Upload or paste image URLs for every background and visual slot across your
                  site. Uploaded images are stored permanently in Vercel Blob.
                </p>
              </div>

              {/* Hero Backdrop & Portrait */}
              <div className="space-y-5 rounded-2xl border border-white/10 bg-[#110D1F] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      Hero Backdrop &amp; About Portrait
                    </h3>
                    <p className="text-xs text-white/55">
                      Clear the Hero Backdrop URL at any time to switch back to the animated 3D
                      violet corridor canvas.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.profile.heroMediaUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            profile: { ...d.profile, heroMediaUrl: "" },
                          }))
                        }
                        className="rounded-full border border-white/15 px-4 py-2 font-mono-tech text-[11px] text-white/80 transition hover:border-[#C084FC]"
                      >
                        USE ANIMATED CORRIDOR (CLEAR)
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => saveSetting("profile", data.profile)}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-5 py-2 font-mono-tech text-xs font-semibold text-white disabled:opacity-50"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingSettings ? "SAVING..." : "SAVE HERO & PORTRAIT"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#0B0914] p-4">
                    <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#06050A]">
                      {data.profile.heroMediaUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={data.profile.heroMediaUrl}
                          alt="Hero backdrop preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-mono-tech text-xs text-white/45">
                          ANIMATED 3D VIOLET CORRIDOR ACTIVE
                        </div>
                      )}
                    </div>
                    <ImageUploader
                      label="Hero Backdrop (16:9 widescreen)"
                      value={data.profile.heroMediaUrl}
                      onChange={(url) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, heroMediaUrl: url },
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#0B0914] p-4">
                    <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#06050A]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.profile.portraitUrl || "/images/portrait.svg"}
                        alt="About portrait preview"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <ImageUploader
                      label="About & CV Portrait (4:5 vertical)"
                      value={data.profile.portraitUrl}
                      onChange={(url) =>
                        setData((d) => ({
                          ...d,
                          profile: { ...d.profile, portraitUrl: url },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Services Backgrounds & Visuals */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Services Section Backgrounds &amp; Visuals
                  </h3>
                  <p className="text-xs text-white/55">
                    Each service has an atmospheric section backdrop, a main card visual, and a
                    mini preview card.
                  </p>
                </div>
                <div className="space-y-4">
                  {data.services.map((service) => {
                    const busy = savingMediaKey === `services-${service.id}`;
                    return (
                      <div
                        key={service.id}
                        className="space-y-4 rounded-2xl border border-white/10 bg-[#110D1F] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h4 className="font-display text-base font-semibold text-white">
                            {service.title}
                          </h4>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "services",
                                service as unknown as Record<string, unknown> & { id: number },
                                service.title
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-1.5 font-mono-tech text-[11px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            <Save className="h-3 w-3" />
                            {busy ? "SAVING..." : "SAVE SERVICE MEDIA"}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                          <ImageUploader
                            label="Atmospheric Backdrop (16:9)"
                            value={service.bgImageUrl}
                            onChange={(url) =>
                              setData((d) => ({
                                ...d,
                                services: d.services.map((s) =>
                                  s.id === service.id ? { ...s, bgImageUrl: url } : s
                                ),
                              }))
                            }
                          />
                          <ImageUploader
                            label="Main Visual (4:5)"
                            value={service.imageUrl}
                            onChange={(url) =>
                              setData((d) => ({
                                ...d,
                                services: d.services.map((s) =>
                                  s.id === service.id ? { ...s, imageUrl: url } : s
                                ),
                              }))
                            }
                          />
                          <ImageUploader
                            label="Mini Preview (4:5)"
                            value={service.miniImageUrl}
                            onChange={(url) =>
                              setData((d) => ({
                                ...d,
                                services: d.services.map((s) =>
                                  s.id === service.id ? { ...s, miniImageUrl: url } : s
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Featured Highlights */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  Featured Highlights Cards
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.featured.map((item) => {
                    const busy = savingMediaKey === `featured-${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="space-y-3 rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "featured",
                                item as unknown as Record<string, unknown> & { id: number },
                                item.title
                              )
                            }
                            className="rounded-full bg-[#7C3AED] px-3.5 py-1 font-mono-tech text-[10px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {busy ? "SAVING..." : "SAVE"}
                          </button>
                        </div>
                        <ImageUploader
                          label={item.tag}
                          value={item.imageUrl}
                          onChange={(url) =>
                            setData((d) => ({
                              ...d,
                              featured: d.featured.map((f) =>
                                f.id === item.id ? { ...f, imageUrl: url } : f
                              ),
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Process Steps */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  Process Step Visuals
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {data.process.map((step) => {
                    const busy = savingMediaKey === `process-${step.id}`;
                    return (
                      <div
                        key={step.id}
                        className="space-y-3 rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {step.code} · {step.title}
                          </p>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "process",
                                step as unknown as Record<string, unknown> & { id: number },
                                step.code
                              )
                            }
                            className="rounded-full bg-[#7C3AED] px-3.5 py-1 font-mono-tech text-[10px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {busy ? "SAVING..." : "SAVE"}
                          </button>
                        </div>
                        <ImageUploader
                          label="Square Icon / Visual"
                          value={step.iconUrl}
                          onChange={(url) =>
                            setData((d) => ({
                              ...d,
                              process: d.process.map((p) =>
                                p.id === step.id ? { ...p, iconUrl: url } : p
                              ),
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Works */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  Selected Works Cover Images (16:10)
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.works.map((work) => {
                    const busy = savingMediaKey === `works-${work.id}`;
                    return (
                      <div
                        key={work.id}
                        className="space-y-3 rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {work.title}{" "}
                            <span className="font-mono-tech text-[11px] text-white/45">
                              ({work.year})
                            </span>
                          </p>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "works",
                                work as unknown as Record<string, unknown> & { id: number },
                                work.title
                              )
                            }
                            className="rounded-full bg-[#7C3AED] px-3.5 py-1 font-mono-tech text-[10px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {busy ? "SAVING..." : "SAVE"}
                          </button>
                        </div>
                        <ImageUploader
                          label={work.category}
                          value={work.imageUrl}
                          onChange={(url) =>
                            setData((d) => ({
                              ...d,
                              works: d.works.map((w) =>
                                w.id === work.id ? { ...w, imageUrl: url } : w
                              ),
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Brands & Partners Logos */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  Brands &amp; Partners Logos
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.brands.map((brand) => {
                    const busy = savingMediaKey === `brands-${brand.id}`;
                    return (
                      <div
                        key={brand.id}
                        className="space-y-3 rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {brand.name}
                          </p>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "brands",
                                brand as unknown as Record<string, unknown> & { id: number },
                                brand.name
                              )
                            }
                            className="rounded-full bg-[#7C3AED] px-3.5 py-1 font-mono-tech text-[10px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {busy ? "SAVING..." : "SAVE"}
                          </button>
                        </div>
                        <ImageUploader
                          label={brand.linkUrl && brand.linkUrl !== "#" ? brand.linkUrl : "Partner Logo"}
                          value={brand.logoUrl}
                          onChange={(url) =>
                            setData((d) => ({
                              ...d,
                              brands: d.brands.map((b) =>
                                b.id === brand.id ? { ...b, logoUrl: url } : b
                              ),
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Impact Milestones / Awards */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  Impact Milestones &amp; Awards Cards
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.awards.map((award) => {
                    const busy = savingMediaKey === `awards-${award.id}`;
                    return (
                      <div
                        key={award.id}
                        className="space-y-3 rounded-2xl border border-white/10 bg-[#110D1F] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-semibold text-white">
                            {award.platform}
                          </p>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              saveMediaItem(
                                "awards",
                                award as unknown as Record<string, unknown> & { id: number },
                                award.platform
                              )
                            }
                            className="rounded-full bg-[#7C3AED] px-3.5 py-1 font-mono-tech text-[10px] font-semibold text-white hover:brightness-110 disabled:opacity-50"
                          >
                            {busy ? "SAVING..." : "SAVE"}
                          </button>
                        </div>
                        <ImageUploader
                          label={`${award.countLabel} · ${award.year}`}
                          value={award.imageUrl}
                          onChange={(url) =>
                            setData((d) => ({
                              ...d,
                              awards: d.awards.map((a) =>
                                a.id === award.id ? { ...a, imageUrl: url } : a
                              ),
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeNav === "visibility" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Section Visibility
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Instantly show or hide any section on the public portfolio page.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() =>
                    saveSetting("sectionVisibility", data.sectionVisibility)
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-6 py-2.5 font-mono-tech text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  SAVE VISIBILITY
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibilityKeys.map((item) => {
                  const enabled = data.sectionVisibility[item.key];
                  return (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#110D1F] px-5 py-4 transition hover:border-[#C084FC]/40"
                    >
                      <span className="text-sm font-medium text-white">
                        {item.label}
                      </span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            sectionVisibility: {
                              ...d.sectionVisibility,
                              [item.key]: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 accent-[#C084FC]"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {activeNav === "works" && renderCollection("works")}
          {activeNav === "featured" && renderCollection("featured")}
          {activeNav === "services" && renderCollection("services")}
          {activeNav === "process" && renderCollection("process")}

          {activeNav === "cv" && (
            <div className="space-y-6">
              <div className="inline-flex rounded-full border border-white/10 bg-[#120E20] p-1">
                {[
                  { id: "experiences" as const, label: "Work Experience" },
                  { id: "education" as const, label: "Education" },
                  { id: "certifications" as const, label: "Certifications" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCvSubTab(t.id)}
                    className={`rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                      cvSubTab === t.id
                        ? "bg-[#7C3AED] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {renderCollection(cvSubTab)}
            </div>
          )}

          {activeNav === "tech" && renderCollection("tech")}
          {activeNav === "brands" && renderCollection("brands")}

          {activeNav === "awards" && (
            <div className="space-y-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveSetting("awardsMeta", data.awardsMeta);
                }}
                className="space-y-4 rounded-2xl border border-white/10 bg-[#110D1F] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-white">
                    Awards Statement &amp; Summary
                  </h3>
                  <button
                    type="submit"
                    className="rounded-full bg-[#7C3AED] px-4 py-2 font-mono-tech text-xs font-medium text-white"
                  >
                    SAVE HEADER
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={data.awardsMeta.statement}
                  onChange={(e) =>
                    setData((d) => ({
                      ...d,
                      awardsMeta: { ...d.awardsMeta, statement: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={data.awardsMeta.summaryLine1}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        awardsMeta: { ...d.awardsMeta, summaryLine1: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                  <input
                    type="text"
                    value={data.awardsMeta.summaryLine2}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        awardsMeta: { ...d.awardsMeta, summaryLine2: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                  />
                </div>
              </form>
              {renderCollection("awards")}
            </div>
          )}

          {activeNav === "testimonials" && (
            <div className="space-y-6">
              <div className="inline-flex rounded-full border border-white/10 bg-[#120E20] p-1">
                <button
                  type="button"
                  onClick={() => setTesSubTab("testimonials")}
                  className={`rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tesSubTab === "testimonials"
                      ? "bg-[#7C3AED] text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Testimonials
                </button>
                <button
                  type="button"
                  onClick={() => setTesSubTab("metrics")}
                  className={`rounded-full px-4 py-2 font-mono-tech text-xs transition ${
                    tesSubTab === "metrics"
                      ? "bg-[#7C3AED] text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  Impact Metrics
                </button>
              </div>
              {renderCollection(tesSubTab)}
            </div>
          )}

          {activeNav === "pricing" && renderCollection("pricing")}
          {activeNav === "faqs" && renderCollection("faqs")}

          {activeNav === "contact" && (
            <div className="space-y-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveSetting("contactOptions", data.contactOptions);
                }}
                className="space-y-4 rounded-2xl border border-white/10 bg-[#110D1F] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-white">
                    Contact Form Dropdown Options
                  </h3>
                  <button
                    type="submit"
                    className="rounded-full bg-[#7C3AED] px-4 py-2 font-mono-tech text-xs font-medium text-white"
                  >
                    SAVE OPTIONS
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Interest Options (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={data.contactOptions.interests.join("\n")}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          contactOptions: {
                            ...d.contactOptions,
                            interests: e.target.value
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Budget Tiers (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={data.contactOptions.budgets.join("\n")}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          contactOptions: {
                            ...d.contactOptions,
                            budgets: e.target.value
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                </div>
              </form>
              {renderCollection("socials")}
            </div>
          )}

          {activeNav === "inbox" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Contact Inbox ({messages.length})
                </h2>
                <p className="mt-1 text-sm text-white/60">
                  Inquiries submitted from your portfolio contact form.
                </p>
              </div>

              <div className="space-y-4">
                {messages.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-white/50">
                    Inbox is empty.
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl border p-5 transition ${
                        msg.isRead
                          ? "border-white/10 bg-[#100C1D]"
                          : "border-[#C084FC]/50 bg-[#17102B]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            {!msg.isRead && (
                              <span className="h-2 w-2 rounded-full bg-[#C084FC]" />
                            )}
                            <h3 className="font-display text-lg font-semibold text-white">
                              {msg.name}
                            </h3>
                            <a
                              href={safeMailtoHref(msg.email)}
                              className="font-mono-tech text-xs text-[#C084FC] hover:underline"
                            >
                              {msg.email}
                            </a>
                          </div>
                          <p className="mt-1 font-mono-tech text-[11px] text-white/50">
                            {msg.interest || "General Inquiry"} ·{" "}
                            {msg.budget || "No budget"} ·{" "}
                            {new Date(msg.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleMessageRead(msg)}
                            className="rounded-full border border-white/15 px-3.5 py-1.5 font-mono-tech text-[11px] text-white/80 hover:border-[#C084FC]"
                          >
                            {msg.isRead ? "MARK UNREAD" : "MARK READ"}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMessage(msg.id)}
                            className="rounded-full border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15"
                            title="Delete message"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-white/85">
                        {msg.details}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeNav === "intelligence" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Visitor Intelligence &amp; VIP Links
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Create custom personalized greeting links and inspect privacy-safe
                    visitor engagement across lenses, case studies, and AI queries.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadInsights()}
                  disabled={loadingInsights}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C084FC]/40 bg-[#7C3AED]/20 px-4 py-2 font-mono-tech text-xs text-[#E9D5FF] hover:bg-[#7C3AED]/35 disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingInsights ? "animate-spin" : ""}`}
                  />
                  {loadingInsights ? "REFRESHING..." : "REFRESH INSIGHTS"}
                </button>
              </div>

              {/* VIP Invite Link Builder */}
              <div className="rounded-2xl border border-[#C084FC]/30 bg-[#120E20] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  VIP Personalized Invite Link Builder
                </h3>
                <p className="mt-1 text-xs text-white/60">
                  Send recruiters, clients, or partners a tailored URL that welcomes them
                  by name and pre-selects their viewing lens.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      maxLength={32}
                      value={vipName}
                      onChange={(e) => setVipName(e.target.value)}
                      placeholder="e.g. Sarah"
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Target Persona Lens
                    </label>
                    <select
                      value={vipPersona}
                      onChange={(e) => setVipPersona(e.target.value as VisitorPersona)}
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    >
                      <option value="recruiter">Hiring / Recruiter</option>
                      <option value="govtech">GovTech &amp; Enterprise</option>
                      <option value="founder">Startup &amp; Product</option>
                      <option value="security">ISO 27001 &amp; QA Lead</option>
                      <option value="general">General Overview</option>
                    </select>
                  </div>
                </div>

                {(() => {
                  const params = new URLSearchParams();
                  if (vipName.trim()) params.set("name", vipName.trim());
                  if (vipPersona !== "general") params.set("for", vipPersona);
                  const origin =
                    typeof window !== "undefined"
                      ? window.location.origin
                      : "https://samir.hexagon.com.ng";
                  const generatedUrl = `${origin}/${params.toString() ? `?${params.toString()}` : ""}`;
                  return (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0914] px-4 py-3">
                      <code className="break-all font-mono-tech text-xs text-[#E9D5FF]">
                        {generatedUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(generatedUrl);
                          showToast("VIP personalized link copied to clipboard.");
                        }}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-1.5 font-mono-tech text-xs font-semibold text-white hover:brightness-110"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        COPY VIP LINK
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Aggregated Analytics from Neon Postgres */}
              {insights ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-[#120E20] p-5">
                      <p className="font-mono-tech text-xs uppercase text-white/50">
                        Total Interactions
                      </p>
                      <p className="mt-2 font-display text-4xl font-bold text-[#C084FC]">
                        {insights.totalEvents}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#120E20] p-5">
                      <p className="font-mono-tech text-xs uppercase text-white/50">
                        Unique Sessions
                      </p>
                      <p className="mt-2 font-display text-4xl font-bold text-[#9ab366]">
                        {insights.uniqueSessions}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#120E20] p-5">
                      <p className="font-mono-tech text-xs uppercase text-white/50">
                        Top Lens
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold uppercase text-white">
                        {insights.topPersonas[0]?.label || "general"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-[#110D1F] p-5">
                      <h3 className="font-mono-tech text-xs uppercase tracking-wider text-white/60">
                        Most Opened Case Studies
                      </h3>
                      <div className="mt-4 space-y-2.5">
                        {insights.topWorks.length === 0 ? (
                          <p className="text-xs text-white/45">No work clicks logged yet.</p>
                        ) : (
                          insights.topWorks.map((w) => (
                            <div
                              key={w.label}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-white/85">{w.label}</span>
                              <span className="font-mono-tech text-xs text-[#9ab366]">
                                {w.count} views
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#110D1F] p-5">
                      <h3 className="font-mono-tech text-xs uppercase tracking-wider text-white/60">
                        Engagement Event Breakdown
                      </h3>
                      <div className="mt-4 space-y-2.5">
                        {insights.topEvents.length === 0 ? (
                          <p className="text-xs text-white/45">No events recorded yet.</p>
                        ) : (
                          insights.topEvents.map((ev) => (
                            <div
                              key={ev.eventType}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="font-mono-tech text-xs text-white/80">
                                {ev.eventType}
                              </span>
                              <span className="font-mono-tech text-xs text-[#C084FC]">
                                {ev.count}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#110D1F] p-5">
                    <h3 className="font-mono-tech text-xs uppercase tracking-wider text-white/60">
                      Recent Anonymous Activity
                    </h3>
                    <div className="mt-4 space-y-2">
                      {insights.recentEvents.length === 0 ? (
                        <p className="text-xs text-white/45">
                          No telemetry events recorded yet.
                        </p>
                      ) : (
                        insights.recentEvents.map((ev) => (
                          <div
                            key={ev.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-[#0B0914] px-3.5 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="rounded-full bg-[#7C3AED]/25 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#E9D5FF]">
                                {ev.eventType}
                              </span>
                              <span className="text-white/85">
                                {ev.label || "—"}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 font-mono-tech text-[10px] text-white/50">
                              <span>lens: {ev.persona}</span>
                              {ev.city && <span>{ev.city}</span>}
                              <span>{ev.createdAt.slice(0, 16).replace("T", " ")}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#110D1F] p-6 text-center font-mono-tech text-xs text-white/55">
                  {loadingInsights
                    ? "Loading visitor intelligence..."
                    : "Click REFRESH INSIGHTS to load anonymized engagement telemetry."}
                </div>
              )}
            </div>
          )}

          {activeNav === "security" && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Security &amp; Backup
                </h2>
                <p className="mt-1 text-sm text-white/60">
                  Update your CMS login credentials or export/restore your portfolio
                  database.
                </p>
              </div>

              <form
                onSubmit={handlePasswordUpdate}
                className="space-y-4 rounded-2xl border border-white/10 bg-[#110D1F] p-6"
              >
                <h3 className="font-display text-lg font-semibold text-white">
                  Admin Credentials
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      value={secEmail}
                      onChange={(e) => setSecEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={secCurrentPw}
                      onChange={(e) => setSecCurrentPw(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-white/60">
                      New Password (optional)
                    </label>
                    <input
                      type="password"
                      value={secNewPw}
                      onChange={(e) => setSecNewPw(e.target.value)}
                      placeholder="Leave blank to keep"
                      className="w-full rounded-xl border border-white/15 bg-[#0B0914] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#7C3AED] px-6 py-2.5 font-mono-tech text-xs font-semibold text-white hover:brightness-110"
                >
                  UPDATE CREDENTIALS
                </button>
              </form>

              <div className="rounded-2xl border border-white/10 bg-[#110D1F] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Database Backup &amp; Reset
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/cms/backup");
                      if (!res.ok) {
                        showToast("Failed to export backup.", true);
                        return;
                      }
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "hexagon-portfolio-backup.json";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#C084FC]/40 bg-[#7C3AED]/20 px-5 py-2.5 font-mono-tech text-xs text-[#E9D5FF] hover:bg-[#7C3AED]/35"
                  >
                    <Download className="h-3.5 w-3.5" />
                    EXPORT JSON BACKUP
                  </button>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-mono-tech text-xs text-white/85 hover:border-[#C084FC]">
                    <Upload className="h-3.5 w-3.5 text-[#C084FC]" />
                    IMPORT JSON SNAPSHOT
                    <input
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => handleImportFile(e.target.files?.[0])}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/10 px-5 py-2.5 font-mono-tech text-xs text-rose-200 hover:bg-rose-500/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    RESET DEMO CONTENT
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
