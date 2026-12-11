# HEXAGON — Audit Changelog

Append-only chronological audit trail of architectural, UI, database, media, and deployment changes. For fast current-state architecture and file lookup, read `CODEBASE_MAP.md`.

---

## 2026-12-11 — Full Intelligence Tiers (1–4) & Immersive Visitor-Name Welcome Greeting
- **Scope:** Personalization Engine, Vercel Edge Geo Context, AI Concierge (`ai`), Visitor Analytics (`visitor_events`), VIP Invite Builder
- **Summary:**
  - **Tier 1 & Immersive Greeting:** Added `src/lib/personalization.ts` (`usePersonalization`), `WelcomeConcierge.tsx` (non-blocking first-visit glass prompt + full personalization/lens modal), returning-visitor counters & `"Resume <Work>"` quick chip, `?name=` & `?for=` URL deep-linking, `HeroSection.tsx` personalized welcome banner, `SelectedWorksSection.tsx` `"For you"` badges, `TechStackSection.tsx` recommended discipline stars, and `ContactSection.tsx` auto-prefill + name capture.
  - **Tier 2 (Vercel Edge Awareness):** Updated `src/app/page.tsx` (`headers()`) to extract and validate `x-vercel-ip-city`, `x-vercel-ip-country`, and `x-vercel-ip-timezone` and compute live collaboration window overlap against `Africa/Lagos` in `HeroSection.tsx` and `WelcomeConcierge.tsx`.
  - **Tier 3 (AI Concierge & JD Fit Matcher):** Installed `ai` (`v7.1.4`) and built `src/app/api/assistant/route.ts` + `AiConciergeDrawer.tsx` (`Ask Samir AI` chat + `JD / Brief Fit Matcher` with direct Contact draft button) using `generateText({ model: "google/gemini-2.5-flash", instructions, ... })` with origin checks, DB rate limiting (`20/hr/IP`), and a deterministic grounded fallback engine when unauthenticated locally.
  - **Tier 4 (Persistent Analytics & VIP Links):** Added `visitor_events` table in `src/lib/db.ts`, `src/app/api/insights/route.ts` (SHA-256 session hashing + admin-guarded `GET`), and `Visitor Intelligence & VIP` tab in `AdminDashboard.tsx` (custom VIP invite URL generator + live analytics).
- **Files Touched:**
  - Added: `src/lib/personalization.ts`, `src/app/api/assistant/route.ts`, `src/app/api/insights/route.ts`, `src/components/portfolio/WelcomeConcierge.tsx`, `src/components/portfolio/AiConciergeDrawer.tsx`
  - Modified: `package.json`, `package-lock.json`, `src/types/portfolio.ts`, `src/lib/db.ts`, `src/app/page.tsx`, `src/components/portfolio/PortfolioApp.tsx`, `src/components/portfolio/HeroSection.tsx`, `src/components/portfolio/FloatingDock.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`, `src/components/portfolio/TechStackSection.tsx`, `src/components/portfolio/ContactSection.tsx`, `src/components/portfolio/CommandPalette.tsx`, `src/components/admin/AdminDashboard.tsx`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** Auto-creates `visitor_events` table via `createSchema()`. AI Gateway routes automatically via `VERCEL_OIDC_TOKEN` on Vercel (with automatic grounded fallback if unavailable).
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live production checks on `https://samir.hexagon.com.ng`.

---

## 2026-12-11 (`e224e8c`) — Decluttered Header & Translucent Sticky Glassmorphic Bottom Dock (`FloatingDock`)
- **Scope:** Header Navigation UX, Bottom Control Dock, Theme Studio Wiring
- **Summary:**
  - Decluttered `Header.tsx` by removing `01 /`–`06 /` numeric prefixes from navigation shortcuts, removing the top-bar `⌘K` button, surface switcher, and stacked email line, and condensing the clock into a single live timezone glass pill beside `MENU`.
  - Created `src/components/portfolio/FloatingDock.tsx` as a translucent sticky glassmorphic bottom dock (`hx-glass-strong hx-spotlight`) housing the `⌘K` Command Palette launcher, `Light` / `Gray` / `Dark` + secondary `System` switcher, live-tinted Theme Studio drawer trigger, quick `/cv` link, and availability-aware `LET'S TALK` CTA.
  - Updated `LeftSettingsBar.tsx` with controlled `open` / `onOpenChange` / `hideTrigger` props so `PortfolioApp.tsx` opens the Theme Studio directly from `FloatingDock`, lifted toast notices above the dock (`bottom-20`), increased `Footer.tsx` bottom clearance (`pb-24`), and adjusted `ScrollTopButton.tsx` mobile offset (`bottom-20`).
- **Files Touched:**
  - Added: `src/components/portfolio/FloatingDock.tsx`
  - Modified: `src/components/portfolio/Header.tsx`, `src/components/portfolio/LeftSettingsBar.tsx`, `src/components/portfolio/PortfolioApp.tsx`, `src/components/portfolio/Footer.tsx`, `src/components/portfolio/ScrollTopButton.tsx`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** None.
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live production check on `https://samir.hexagon.com.ng`.

---

## 2026-12-11 (`e224e8c`) — Comprehensive Security Audit Remediations (OWASP Top 10 / ASVS Hardening)
- **Scope:** Auth & Session Security, PostgreSQL TLS, API Validation & CSRF, Media Upload Security, Frontend XSS/Injection Defense, HTTP Security Headers, Supply Chain
- **Summary:**
  - Added `src/lib/security.ts` providing strict URL/image/email/IANA-timezone sanitizers, `verifyOrigin()` CSRF protection, Postgres-backed `checkRateLimit()`, raster image magic-byte verification (`detectImageMagicBytes()`), RFC 6350 `escapeVCardValue()`, and structured JSON `auditLog()`.
  - Removed hardcoded `admin@hexagon.studio` / `admin1234` credentials from `src/lib/db.ts`, `AdminLogin.tsx`, and `AdminPortalShell.tsx`; gated first-run admin seeding on `ADMIN_INITIAL_EMAIL` + `ADMIN_INITIAL_PASSWORD` (>= 12 chars) and documented them in `.env.example`.
  - Enabled strict PostgreSQL TLS certificate verification (`rejectUnauthorized: true`) in `src/lib/db.ts` and added `users.token_version` + `rate_limits` tables.
  - Hardened `src/lib/auth.ts` and `/api/auth/*`: async `scrypt` (`N=32768`, transparent legacy hash upgrade), 12–128 char password policy, constant-time dummy verification against email-enumeration timing side-channels, `token_version` server-side revocation on logout and credential updates, 24h TTL, `SameSite=Strict` cookies, `Cache-Control: no-store`, and rate limiting (5 attempts / 15 min) on `/api/auth/login`.
  - Hardened `src/lib/portfolio-repo.ts`, `/api/cms/*`, and `/api/messages/*`: fixed `Object.hasOwn` prototype-key bypass in `isValidCollection()`, added allowlisted settings sanitization (`sanitizeSettingValue()`), URL sanitization on all CMS/backup writes, 500-item batch caps, 2MB backup & 16KB message payload limits, contact-form rate limiting (5/hr/IP), paginated `GET /api/messages`, CSRF `Origin` checks, and full `try/catch` error handling.
  - Hardened `/api/upload` and `/api/uploads/[filename]`: disallowed unsanitized SVG uploads, enforced magic-byte verification (PNG/JPEG/WEBP/GIF), collision-free UUID filenames, async `fs.promises`, canonical path checks, `X-Content-Type-Options: nosniff`, and `Content-Security-Policy: default-src 'none'; sandbox`.
  - Hardened frontend links (`CvDocument`, `AboutCvSection`, `BrandsSection`, `FeaturedSection`, `Footer`, `Header`, `SelectedWorksSection`, `AdminDashboard`, `ImageUploader`), escaped all vCard fields in `src/lib/cv-export.ts`, added `robots: { index: false, follow: false }` on `/admin`, added CSP/HSTS/XFO/nosniff/Referrer-Policy/Permissions-Policy + `poweredByHeader: false` in `next.config.ts`, and resolved 4 high-severity transitive `zod` advisories via `package.json` `overrides`.
- **Files Touched:**
  - Added: `src/lib/security.ts`
  - Modified: `src/lib/db.ts`, `src/lib/auth.ts`, `src/lib/portfolio-repo.ts`, `src/lib/cv-export.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/auth/password/route.ts`, `src/app/api/cms/settings/route.ts`, `src/app/api/cms/[collection]/route.ts`, `src/app/api/cms/[collection]/[id]/route.ts`, `src/app/api/cms/backup/route.ts`, `src/app/api/messages/route.ts`, `src/app/api/messages/[id]/route.ts`, `src/app/api/upload/route.ts`, `src/app/api/uploads/[filename]/route.ts`, `src/app/admin/page.tsx`, `src/components/admin/AdminLogin.tsx`, `src/components/admin/AdminPortalShell.tsx`, `src/components/admin/AdminDashboard.tsx`, `src/components/admin/ImageUploader.tsx`, `src/components/cv/CvDocument.tsx`, `src/components/portfolio/AboutCvSection.tsx`, `src/components/portfolio/BrandsSection.tsx`, `src/components/portfolio/FeaturedSection.tsx`, `src/components/portfolio/Footer.tsx`, `src/components/portfolio/Header.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`, `next.config.ts`, `package.json`, `package-lock.json`, `.env.example`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** Auto-migrates `users.token_version` and creates `rate_limits` table on startup. Optional `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD` env vars for fresh DB bootstrap.
- **Verification:** `npm audit` (0 vulnerabilities), `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

---

## 2026-12-11 (`f53108f`) — Tech Stack Bento Matrix, `⌘K` Command Palette & Executive Sophistication Suite
- **Scope:** Capability Matrix Redesign, Navigation UX, Glass Lighting, Case Studies, `/cv` Recruiter Kit
- **Summary:**
  - Redesigned `TechStackSection.tsx` (`#stackScroll`) as an Interactive Bento Capability Matrix with category pill filters, telemetry summary header (`Capabilities`, `Avg Mastery`, `Lens`), SVG circular mastery rings, and maturity tiers (`Principal` / `Advanced` / `Proficient`).
  - Added global `⌘K` / `Ctrl+K` `CommandPalette.tsx` for instant section jumps, direct case study launches, Light/Gray/Dark/System surface & accent switching, email copy, and vCard `.vcf` download, paired with desktop `⌘K` triggers in `Header.tsx`.
  - Added `ChapterRail.tsx` featuring a top viewport gradient reading hairline and right-edge IntersectionObserver scroll-spy rail across `#topScroll`–`#contactScroll`.
  - Upgraded `SelectedWorksSection.tsx` into a 3-tab Executive Case Study Architecture modal (*Overview & Narrative*, *BA & Delivery Scope*, *Governance & QA*) and added cursor-tracked `.hx-spotlight` specular glass lighting across glass cards.
  - Added `src/lib/cv-export.ts` (`buildVCard`, `downloadVCard`, `buildAtsPlainText`) and wired `VCARD` + `COPY ATS` quick-share buttons into `CvDocument.tsx`.
- **Files Touched:**
  - Added: `src/lib/cv-export.ts`, `src/components/portfolio/CommandPalette.tsx`, `src/components/portfolio/ChapterRail.tsx`
  - Modified: `src/app/globals.css`, `src/components/portfolio/TechStackSection.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`, `src/components/portfolio/PortfolioApp.tsx`, `src/components/portfolio/Header.tsx`, `src/components/portfolio/HeroSection.tsx`, `src/components/portfolio/FeaturedSection.tsx`, `src/components/portfolio/ServicesSection.tsx`, `src/components/portfolio/ProcessSection.tsx`, `src/components/portfolio/AboutCvSection.tsx`, `src/components/portfolio/BrandsSection.tsx`, `src/components/portfolio/AwardsSection.tsx`, `src/components/portfolio/FaqSection.tsx`, `src/components/portfolio/ContactSection.tsx`, `src/components/cv/CvDocument.tsx`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** None.
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live checks on `https://samir.hexagon.com.ng/` and `/cv`.

---

## 2026-12-11 (`02ffaf0`) — Glassmorphism Layer, Deeper Dual Grain, Olive Expansion & WYSIWYG CV Print Preview
- **Scope:** Design System (`globals.css`), Portfolio Sections, `/cv` Print Layout
- **Summary:**
  - Added frosted glassmorphism tokens and reusable `.hx-glass`, `.hx-glass-strong`, and `.hx-glass-pill` utilities with specular inset highlights across Dark, Gray, and Light surfaces, paired with ambient violet + olive backdrop orbs in `PortfolioApp.tsx` and `CvDocument.tsx`.
  - Deepened background grain via a dual-layer monochrome SVG `feTurbulence` + `feComponentTransfer` contrast pipeline (`.hx-bg-grain` at `z-index: 1` + `.hx-grain-overlay` at `z-index: 60`) with stronger opacity per surface mode.
  - Expanded `--accent-olive` / `--accent-olive-wash` / `--border-olive` accents across all portfolio sections (`Hero`, `Header`, `LeftSettingsBar`, `SelectedWorks`, `Featured`, `Services`, `Process`, `AboutCv`, `TechStack`, `Brands`, `Awards`, `Testimonials`, `Pricing`, `Faq`, `Contact`, `Footer`, `ScrollTopButton`) and `/cv`.
  - Fixed `/cv` print preview fidelity in `@media print` and `CvDocument.tsx`: removed the destructive `.cv-sheet * { color: #111 !important }` override, added explicit `.cv-print-root`, `.cv-print-outer`, `.cv-print-header-row`, `.cv-print-grid` (8fr/4fr), and `.cv-print-projects-grid` A4 layout rules, set `@page { size: A4 portrait; margin: 0; }`, and added a `PDF: MATCH SCREEN` vs `PDF: WHITE PAPER` toggle.
- **Files Touched:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/cv/CvDocument.tsx`, all portfolio UI components (`PortfolioApp.tsx`, `Header.tsx`, `LeftSettingsBar.tsx`, `HeroSection.tsx`, `SelectedWorksSection.tsx`, `FeaturedSection.tsx`, `ServicesSection.tsx`, `ProcessSection.tsx`, `AboutCvSection.tsx`, `TechStackSection.tsx`, `BrandsSection.tsx`, `AwardsSection.tsx`, `TestimonialsSection.tsx`, `PricingSection.tsx`, `FaqSection.tsx`, `ContactSection.tsx`, `Footer.tsx`, `ScrollTopButton.tsx`), `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** None.
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live production checks on `https://samir.hexagon.com.ng/` and `/cv`.

---

## 2026-12-10 (`b9d24dc`) — Light / Gray / Dark Surface Modes, Secondary System Auto & Grainy Texture
- **Scope:** Surface Architecture, CSS Grain Texture, Portfolio Components, `/cv`, Admin CMS
- **Summary:**
  - Added three primary explicit surface modes (**Light** warm paper, **Gray** architectural slate, **Dark** obsidian) plus **System** as a secondary OS-following mode via `SurfaceMode` / `ResolvedSurface` types and `useSurfaceMode()` (`src/lib/surface-mode.ts`) with `hx_surface_mode` persistence.
  - Added a system-wide tactile **grainy texture** overlay (`.hx-grain-overlay` in `src/app/globals.css` and `src/app/layout.tsx`) using pure inline SVG `feTurbulence` monochrome noise with mode-tuned `--grain-opacity` & `--grain-blend` (`hidden` in `@media print`).
  - Refactored all 18 portfolio components, `Header.tsx` (compact surface switcher + offcanvas controls), `LeftSettingsBar.tsx` (3-button primary Surface Mode + secondary System toggle), `HeroSection.tsx` (surface-aware corridor canvas & scrims), `CursorTrail.tsx`, and `CvDocument.tsx` to semantic surface/ink CSS custom properties with contrast-tuned light/olive overrides.
  - Added `Default Surface Mode` selector in `AdminDashboard.tsx` (`Profile, Hero & Theme`) and locked `AdminPortalShell.tsx` to `data-surface="dark"`.
- **Files Touched:**
  - Added: `src/lib/surface-mode.ts`
  - Modified: `src/types/portfolio.ts`, `src/lib/seed-data.ts`, `src/app/globals.css`, `src/app/layout.tsx`, all portfolio components (`PortfolioApp.tsx`, `Header.tsx`, `HeroSection.tsx`, `LeftSettingsBar.tsx`, `CursorTrail.tsx`, `ScrollRevealText.tsx`, `ScrollTopButton.tsx`, `SelectedWorksSection.tsx`, `FeaturedSection.tsx`, `ServicesSection.tsx`, `ProcessSection.tsx`, `AboutCvSection.tsx`, `TechStackSection.tsx`, `BrandsSection.tsx`, `AwardsSection.tsx`, `TestimonialsSection.tsx`, `PricingSection.tsx`, `FaqSection.tsx`, `ContactSection.tsx`, `Footer.tsx`), `src/components/cv/CvDocument.tsx`, `src/components/admin/AdminDashboard.tsx`, `src/components/admin/AdminPortalShell.tsx`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** Backward-compatible optional `profile.surfaceMode` JSON field (defaults to `"dark"` when unset in existing Neon Postgres rows).
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live production check on `https://samir.hexagon.com.ng`.

---

## 2026-12-10 (`bafd322`) — Theme Propagation Hardening (`/cv`, `CursorTrail`) & Governance Checks
- **Scope:** Theme Tokens, `/cv` & Portfolio UI, `npm run map:check` Governance
- **Summary:**
  - Extended active `data-theme` + `hx_theme` persistence and Option A olive green dual-accents to `CvDocument.tsx` (`/cv`), `CursorTrail.tsx` (dynamic RGB palettes per `ThemePreset`), `ScrollTopButton.tsx`, `LeftSettingsBar.tsx`, `SelectedWorksSection.tsx`, `FeaturedSection.tsx`, and `ContactSection.tsx`.
  - Hardened `scripts/check-codebase-map.mjs` to enforce the `<=250`-line token budget on `CODEBASE_MAP.md`, verify `CHANGELOG.md` audit entries, and verify `AGENTS.md` protocol markers.
- **Files Touched:** `src/components/portfolio/PortfolioApp.tsx`, `src/components/portfolio/CursorTrail.tsx`, `src/components/cv/CvDocument.tsx`, `src/components/portfolio/ScrollTopButton.tsx`, `src/components/portfolio/LeftSettingsBar.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`, `src/components/portfolio/FeaturedSection.tsx`, `src/components/portfolio/ContactSection.tsx`, `scripts/check-codebase-map.mjs`, `CODEBASE_MAP.md`, `CHANGELOG.md`
- **DB / Env Impact:** None.
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live checks on `https://samir.hexagon.com.ng/` and `/cv`.

---

## 2026-12-10 (`46daacc`) — Olive Green Dual-Accent Design & Codebase Documentation System
- **Scope:** UI Theme Tokens, Portfolio Components, Admin CMS, Tooling & Governance Docs
- **Summary:**
  - Infused Option A olive green dual-accents (`--accent-olive`, `--accent-olive-deep`, `--accent-olive-soft`, `--accent-olive-glow`, `--border-olive`) and added a selectable `olive` (`Olive Obsidian`) theme preset alongside existing purple/lilac presets.
  - Added `CODEBASE_MAP.md` (token-optimized file/architecture map), `CHANGELOG.md` (append-only audit log), `scripts/check-codebase-map.mjs` (`npm run map:check`), and mandatory maintenance rules in `AGENTS.md`.
- **Files Touched:**
  - Modified: `src/types/portfolio.ts`, `src/app/globals.css`, `src/components/portfolio/LeftSettingsBar.tsx`, `src/components/admin/AdminDashboard.tsx`, `src/components/portfolio/HeroSection.tsx`, `src/components/portfolio/Header.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`, `src/components/portfolio/AboutCvSection.tsx`, `src/components/portfolio/FeaturedSection.tsx`, `src/components/portfolio/AwardsSection.tsx`, `src/components/portfolio/ContactSection.tsx`, `src/components/portfolio/Footer.tsx`, `package.json`, `AGENTS.md`
  - Added: `CODEBASE_MAP.md`, `CHANGELOG.md`, `scripts/check-codebase-map.mjs`
- **DB / Env Impact:** None (new `"olive"` theme preset works dynamically via Theme Studio & CMS `profile.themePreset`).
- **Verification:** `npm run map:check`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live production check on `https://samir.hexagon.com.ng`.

---

## 2026-12-10 (`79aa785`) — Portrait Cutout, 9 Organization Logos & Branded Work Covers
- **Scope:** Media Assets, Portfolio UI, Admin CMS, Neon Postgres Seed
- **Summary:**
  - Removed outdoor background from Samir's portrait via local OpenCV GrabCut + Gaussian alpha feathering (`profile/samir-portrait.png`, 800×1000 transparent PNG).
  - Optimized 9 partner/product logos (`payjigawa`, `paykaduna`, `fusion`, `plateauigr`, `payzamfara` compressed from 9222×9222, `sustyvibes` converted from AVIF, `softnet` white wordmark recolored to `#181426`, `birs`, `ppfn`) and generated 4 branded 16:10 Selected Works cover images; uploaded all 14 assets to Vercel Blob.
  - Updated `BrandsSection.tsx` (frosted full-color logo badges), `AboutCvSection.tsx` (`object-top` + violet studio glow), and `AdminDashboard.tsx` (`Brands & Partners Logos` inside `Media & Backgrounds`).
- **Files Touched:** `src/lib/seed-data.ts`, `src/components/portfolio/BrandsSection.tsx`, `src/components/portfolio/AboutCvSection.tsx`, `src/components/admin/AdminDashboard.tsx`
- **DB / Env Impact:** Ran `resetToDemoSeed()` against Neon Postgres `hexagon-db` (`portraitUrl`, 6 `works`, 11 `brands` with 9 Blob logo URLs).
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, live HTTP `200` on `/`, `/cv`, `/admin`, `/api/portfolio`, and all 16 Blob URLs on `https://samir.hexagon.com.ng`.

---

## 2026-12-10 (`b9861ef`) — Obsidian/Violet Blob Backgrounds & Media CMS Tab
- **Scope:** Media Generation, Blob Storage, Admin CMS, Neon Postgres Seed
- **Summary:**
  - Generated 10 cohesive obsidian/violet visuals and uploaded them to Vercel Blob (`backgrounds/*`), wiring them into `heroMediaUrl`, `services`, `featured_items`, `process_steps`, and `awards`.
  - Added dedicated `Media & Backgrounds` workspace tab to `AdminDashboard.tsx` and set `profile.timezone` to `Africa/Lagos`.
  - Updated spinning seal text in `AboutCvSection.tsx` and `SelectedWorksSection.tsx`.
- **Files Touched:** `src/lib/seed-data.ts`, `src/components/admin/AdminDashboard.tsx`, `src/components/portfolio/AboutCvSection.tsx`, `src/components/portfolio/SelectedWorksSection.tsx`
- **DB / Env Impact:** Re-seeded Neon Postgres `hexagon-db` via `resetToDemoSeed()`.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, live HTTP `200` on `/`, `/admin`, `/api/portfolio`, and all 10 Blob URLs.

---

## 2026-12-10 (`4ae1233`) — CV Population & Custom Domain Setup
- **Scope:** Seed Content, Metadata, DNS/TLS
- **Summary:**
  - Populated Samirudeen Abdulateef's complete CV (profile, 6 work/volunteering roles, 2 education entries, 8 certifications/courses, 6 products, 14 skills/tools, 6 milestones, 3 metrics, 4 FAQs, 3 socials) into Neon Postgres and `src/lib/seed-data.ts`.
  - Updated `src/app/layout.tsx` metadata and attached `samir.hexagon.com.ng` (`CNAME` on GO54 DNS + Vercel TLS cert `cert_OS3BIlszJAv9bqpFF2z6jkPh`).
- **Files Touched:** `src/lib/seed-data.ts`, `src/app/layout.tsx`
- **DB / Env Impact:** Re-seeded Neon Postgres `hexagon-db`.
- **Verification:** Live HTTP `200` on `https://samir.hexagon.com.ng/`, `/cv`, and `/api/portfolio`.

---

## 2026-12-10 (`862ed18`) — PostgreSQL & Vercel Blob Migration + Production Provisioning
- **Scope:** Persistence Layer, Auth, File Upload API, Vercel Infra
- **Summary:**
  - Migrated `src/lib/db.ts`, `src/lib/auth.ts`, `src/lib/portfolio-repo.ts`, pages, and all API routes from `node:sqlite` to async PostgreSQL (`pg` + `@vercel/functions`), and updated `src/app/api/upload/route.ts` to `@vercel/blob`.
  - Provisioned Vercel project `hexagon-app` (`prj_Via3BVUeTDWuI2wHmttx05dZEAM2`), Neon Postgres `hexagon-db`, Vercel Blob `hexagon-media`, and `AUTH_SECRET`.
- **Files Touched:** `package.json`, `package-lock.json`, `next.config.ts`, `src/lib/*`, `src/app/page.tsx`, `src/app/cv/page.tsx`, `src/app/api/**`; deleted `src/types/node-sqlite.d.ts`; added `.env.example` (gitignored).
- **DB / Env Impact:** Created 18 Postgres tables in `hexagon-db` and configured `DATABASE_URL*`, `POSTGRES_*`, `BLOB_READ_WRITE_TOKEN`, and `AUTH_SECRET` on Vercel.
- **Verification:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, live HTTP `200` on `/`, `/cv`, `/api/portfolio`, `/api/auth/me`.

---

## 2026-12-10 (`fb192c6`) — Initial HEXAGON Portfolio, Printable CV & Admin CMS
- **Scope:** Application Core, UI, API, GitHub Repo
- **Summary:** Built complete interactive dark-obsidian portfolio, `/cv` printable document, `/admin` CMS portal, SQLite database layer, and pushed to `Samirudeen/hexagon-app`.
- **Files Touched:** 78 files across `src/` and `public/images/`.

---

## 2026-12-10 (`680b52f`) — Create Next App Bootstrap
- **Scope:** Repository Initialization
- **Summary:** Initial Next.js `16.5.1` scaffold commit.
