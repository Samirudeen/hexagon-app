"use client";

import { useEffect, useState } from "react";
import type { PortfolioData, ThemePreset } from "@/types/portfolio";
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

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const v = initialData.sectionVisibility;

  return (
    <div className="min-h-screen bg-[#06050A] text-[#F5F3FF]">
      <CursorTrail enabled={trailEnabled} />
      <ScrollTopButton />
      <LeftSettingsBar
        theme={theme}
        onThemeChange={setTheme}
        trailEnabled={trailEnabled}
        onToggleTrail={() => setTrailEnabled((prev) => !prev)}
      />

      <Header
        profile={initialData.profile}
        visibility={v}
        socials={initialData.socials}
      />

      <main>
        <HeroSection profile={initialData.profile} />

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
