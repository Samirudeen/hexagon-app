"use client";

import { useEffect, useState } from "react";
import type { PortfolioData, ThemePreset } from "@/types/portfolio";
import {
  THEME_STORAGE_KEY,
  VALID_THEMES,
  useSurfaceMode,
} from "@/lib/surface-mode";
import { CursorTrail } from "./CursorTrail";
import { ScrollTopButton } from "./ScrollTopButton";
import { LeftSettingsBar } from "./LeftSettingsBar";
import { Header } from "./Header";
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

export function PortfolioApp({ initialData }: { initialData: PortfolioData }) {
  const [theme, setTheme] = useState<ThemePreset>(
    initialData.profile.themePreset || "lilac"
  );
  const [trailEnabled, setTrailEnabled] = useState(true);
  const { surfaceMode, resolvedSurface, systemPref, setSurfaceMode } =
    useSurfaceMode(initialData.profile.surfaceMode || "dark");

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

  const handleThemeChange = (nextTheme: ThemePreset) => {
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore storage access errors
    }
  };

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
      <LeftSettingsBar
        theme={theme}
        onThemeChange={handleThemeChange}
        surfaceMode={surfaceMode}
        resolvedSurface={resolvedSurface}
        systemPref={systemPref}
        onSurfaceModeChange={setSurfaceMode}
        trailEnabled={trailEnabled}
        onToggleTrail={() => setTrailEnabled((prev) => !prev)}
      />

      <Header
        profile={initialData.profile}
        visibility={v}
        socials={initialData.socials}
        surfaceMode={surfaceMode}
        resolvedSurface={resolvedSurface}
        systemPref={systemPref}
        onSurfaceModeChange={setSurfaceMode}
      />

      <main className="relative z-10">
        <HeroSection profile={initialData.profile} resolvedSurface={resolvedSurface} />

        {v.works && <SelectedWorksSection works={initialData.works} />}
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
        {v.techStack && <TechStackSection tech={initialData.tech} />}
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
          />
        )}
      </main>

      <Footer profile={initialData.profile} socials={initialData.socials} />
    </div>
  );
}
