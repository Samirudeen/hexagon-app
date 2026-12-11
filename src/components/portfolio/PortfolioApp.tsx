"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type {
  PortfolioData,
  ThemePreset,
  VisitorEdgeContext,
} from "@/types/portfolio";
import {
  THEME_STORAGE_KEY,
  VALID_THEMES,
  useSurfaceMode,
} from "@/lib/surface-mode";
import { trackInsight, usePersonalization } from "@/lib/personalization";
import { CursorTrail } from "./CursorTrail";
import { ScrollTopButton } from "./ScrollTopButton";
import { LeftSettingsBar } from "./LeftSettingsBar";
import { Header } from "./Header";
import { ChapterRail } from "./ChapterRail";
import { CommandPalette } from "./CommandPalette";
import { FloatingDock } from "./FloatingDock";
import { WelcomeConcierge } from "./WelcomeConcierge";
import { AiConciergeDrawer } from "./AiConciergeDrawer";
import { HeroSection } from "./HeroSection";
import { SelectedWorksSection } from "./SelectedWorksSection";
import { FeaturedSection } from "./FeaturedSection";
import { ServicesSection } from "./ServicesSection";
import { ProcessSection } from "./ProcessSection";
import { AboutCvSection } from "./AboutCvSection";
import { TechStackSection } from "./TechStackSection";
import { BrandsSection } from "./BrandsSection";
import { AwardsSection } from "./AwardsSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { PricingSection } from "./PricingSection";
import { FaqSection } from "./FaqSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";

const DEFAULT_EDGE_CONTEXT: VisitorEdgeContext = {
  city: "",
  country: "",
  timezone: "",
};

export function PortfolioApp({
  initialData,
  edgeContext = DEFAULT_EDGE_CONTEXT,
}: {
  initialData: PortfolioData;
  edgeContext?: VisitorEdgeContext;
}) {
  const [theme, setTheme] = useState<ThemePreset>(
    initialData.profile.themePreset || "lilac"
  );
  const [trailEnabled, setTrailEnabled] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [externalWorkId, setExternalWorkId] = useState<number | null>(null);
  const [draftDetails, setDraftDetails] = useState("");
  const [toastText, setToastText] = useState<string | null>(null);

  const { surfaceMode, resolvedSurface, systemPref, setSurfaceMode } =
    useSurfaceMode(initialData.profile.surfaceMode || "dark");

  const {
    visitor,
    hydrated,
    greeting,
    overlap,
    personaConfig,
    setVisitorName,
    setPersona,
    recordWorkView,
    recordCategoryInterest,
    dismissWelcome,
    resetVisitor,
  } = usePersonalization(edgeContext, initialData.profile.timezone || "Africa/Lagos");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemePreset | null;
      if (saved && VALID_THEMES.has(saved)) {
        queueMicrotask(() => setTheme(saved));
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Delegated cursor-tracked specular lighting for all .hx-spotlight glass panels
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      const card = e.target.closest(".hx-spotlight");
      if (!(card instanceof HTMLElement)) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Log one anonymous page_view insight per browser session after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (!sessionStorage.getItem("hx_pv_sent")) {
        sessionStorage.setItem("hx_pv_sent", "1");
        trackInsight("page_view", visitor.name ? "named_visit" : "visit", visitor.persona);
      }
    } catch {
      // ignore storage errors
    }
  }, [hydrated, visitor.name, visitor.persona]);

  const handleThemeChange = useCallback((nextTheme: ThemePreset) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore storage access errors
    }
  }, []);

  const showNotice = useCallback((message: string) => {
    setToastText(message);
    window.setTimeout(() => {
      setToastText((curr) => (curr === message ? null : curr));
    }, 2800);
  }, []);

  const lastWorkTitle = visitor.lastWorkId
    ? initialData.works.find((w) => w.id === visitor.lastWorkId)?.title
    : undefined;

  const v = initialData.sectionVisibility;

  return (
    <div className="relative min-h-screen bg-[var(--bg-void)] text-[var(--text-primary)] transition-colors duration-300">
      {/* Ambient Violet + Olive Glass Backdrop Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden no-print"
      >
        <div
          className="absolute -left-32 top-[12%] h-[420px] w-[420px] rounded-full blur-3xl"
          style={{ background: "var(--accent-olive-glow)", opacity: 0.42 }}
        />
        <div
          className="absolute -right-28 top-[38%] h-[460px] w-[460px] rounded-full blur-3xl"
          style={{ background: "var(--accent-glow)", opacity: 0.48 }}
        />
        <div
          className="absolute bottom-[6%] left-[22%] h-[380px] w-[380px] rounded-full blur-3xl"
          style={{ background: "var(--accent-olive-glow)", opacity: 0.36 }}
        />
      </div>

      <CursorTrail enabled={trailEnabled} theme={theme} surface={resolvedSurface} />
      <ScrollTopButton />
      <ChapterRail visibility={v} />
      <LeftSettingsBar
        theme={theme}
        onThemeChange={handleThemeChange}
        surfaceMode={surfaceMode}
        resolvedSurface={resolvedSurface}
        systemPref={systemPref}
        onSurfaceModeChange={setSurfaceMode}
        trailEnabled={trailEnabled}
        onToggleTrail={() => setTrailEnabled((prev) => !prev)}
        open={studioOpen}
        onOpenChange={setStudioOpen}
        hideTrigger
      />

      <FloatingDock
        surfaceMode={surfaceMode}
        resolvedSurface={resolvedSurface}
        systemPref={systemPref}
        onSurfaceModeChange={setSurfaceMode}
        onOpenCommandPalette={() => setCmdOpen(true)}
        onOpenThemeStudio={() => setStudioOpen(true)}
        onOpenPersonalize={() => setPersonalizeOpen(true)}
        onOpenAi={() => setAiOpen(true)}
        visitorName={visitor.name}
        persona={visitor.persona}
        availabilityEnabled={initialData.profile.availabilityEnabled}
      />

      <WelcomeConcierge
        hydrated={hydrated}
        visitor={visitor}
        greeting={greeting}
        edgeContext={edgeContext}
        overlap={overlap}
        modalOpen={personalizeOpen}
        onModalOpenChange={setPersonalizeOpen}
        onSaveName={setVisitorName}
        onSelectPersona={setPersona}
        onDismissPrompt={dismissWelcome}
        onReset={resetVisitor}
        onNotify={showNotice}
      />

      <AiConciergeDrawer
        open={aiOpen}
        onOpenChange={setAiOpen}
        visitor={visitor}
        greeting={greeting}
        fullName={initialData.profile.fullName}
        onDraftInquiry={(text) => setDraftDetails(text)}
      />

      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        data={initialData}
        theme={theme}
        onThemeChange={handleThemeChange}
        surfaceMode={surfaceMode}
        onSurfaceModeChange={setSurfaceMode}
        trailEnabled={trailEnabled}
        onToggleTrail={() => setTrailEnabled((prev) => !prev)}
        onOpenWork={(id) => setExternalWorkId(id)}
        onOpenAi={() => setAiOpen(true)}
        onOpenPersonalize={() => setPersonalizeOpen(true)}
        onNotify={showNotice}
      />

      <Header
        profile={initialData.profile}
        visibility={v}
        socials={initialData.socials}
        surfaceMode={surfaceMode}
        systemPref={systemPref}
        onSurfaceModeChange={setSurfaceMode}
        onOpenCommandPalette={() => setCmdOpen(true)}
      />

      {toastText && (
        <div className="no-print hx-glass-strong fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border-olive)] px-4 py-2 font-mono-tech text-xs text-[var(--accent-olive-soft)] shadow-xl">
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-olive)]" />
          <span>{toastText}</span>
        </div>
      )}

      <main className="relative z-10">
        <HeroSection
          profile={initialData.profile}
          resolvedSurface={resolvedSurface}
          visitor={visitor}
          greeting={greeting}
          edgeContext={edgeContext}
          overlap={overlap}
          lastWorkTitle={lastWorkTitle}
          onOpenPersonalize={() => setPersonalizeOpen(true)}
          onResumeWork={
            visitor.lastWorkId
              ? () => {
                  setExternalWorkId(visitor.lastWorkId);
                  document
                    .getElementById("workScroll")
                    ?.scrollIntoView({ behavior: "smooth" });
                }
              : undefined
          }
          onOpenAi={() => setAiOpen(true)}
        />

        {v.works && (
          <SelectedWorksSection
            works={initialData.works}
            externalWorkId={externalWorkId}
            onExternalWorkHandled={() => setExternalWorkId(null)}
            persona={visitor.persona}
            onWorkOpened={recordWorkView}
          />
        )}
        {v.featured && <FeaturedSection items={initialData.featured} />}
        {v.services && <ServicesSection services={initialData.services} />}
        {v.process && <ProcessSection steps={initialData.process} />}
        {v.aboutCv && (
          <AboutCvSection
            profile={initialData.profile}
            experiences={initialData.experiences}
            education={initialData.education}
            certifications={initialData.certifications}
          />
        )}
        {v.techStack && (
          <TechStackSection
            tech={initialData.tech}
            persona={visitor.persona}
            onCategoryTrack={recordCategoryInterest}
          />
        )}
        {v.brands && <BrandsSection brands={initialData.brands} />}
        {v.awards && (
          <AwardsSection meta={initialData.awardsMeta} awards={initialData.awards} />
        )}
        {v.testimonials && (
          <TestimonialsSection
            testimonials={initialData.testimonials}
            metrics={initialData.metrics}
          />
        )}
        {v.pricing && <PricingSection plans={initialData.pricing} />}
        {v.faq && <FaqSection faqs={initialData.faqs} />}
        {v.contact && (
          <ContactSection
            profile={initialData.profile}
            options={initialData.contactOptions}
            prefillName={visitor.name}
            prefillInterest={personaConfig.recommendedInterest}
            prefillDetails={draftDetails}
            onNameCaptured={setVisitorName}
          />
        )}
      </main>

      <Footer profile={initialData.profile} socials={initialData.socials} />
    </div>
  );
}
