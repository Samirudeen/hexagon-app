# HEXAGON — Codebase Map

> **Read this file first** before broad searches or full-repo reads. Keep it concise (~200 lines). Full commit/audit history lives in `CHANGELOG.md`. Verify 0 drift with `npm run map:check`.

## Architecture & Runtime

- **Stack:** Next.js `16.5.1` (App Router, Turbopack), React `19`, TypeScript `5`, Tailwind CSS `4`.
- **Database:** Neon PostgreSQL (`pg.Pool` + `@vercel/functions` `attachDatabasePool`) in `src/lib/db.ts`; all content/auth/CV queries go through `src/lib/portfolio-repo.ts` and `src/lib/auth.ts`.
- **Media Storage:** Vercel Blob (`@vercel/blob`) via `src/app/api/upload/route.ts` (local disk fallback `data/uploads/` when `BLOB_READ_WRITE_TOKEN` is absent).
- **Auth:** HMAC-SHA256 signed `hx_admin_session` HTTP-only cookie (`AUTH_SECRET` env or DB-persisted `auth_secret`), scrypt password hashes in `users`.
- **Hosting & Repo:** GitHub `Samirudeen/hexagon-app` (`main`) → Vercel `hexagon9/hexagon-app` (`https://samir.hexagon.com.ng`).

## File Index

### App Pages & Styling
| Path | Responsibility |
|---|---|
| `src/app/layout.tsx` | Root HTML shell, Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`), SEO metadata, dual `.hx-bg-grain` & `.hx-grain-overlay` layers |
| `src/app/page.tsx` | Dynamic SSR home portfolio page; loads `getPortfolioData()` and renders `PortfolioApp` |
| `src/app/cv/page.tsx` | Dynamic SSR printable CV/PDF page; loads `getPortfolioData()` and renders `CvDocument` |
| `src/app/admin/page.tsx` | Dynamic SSR entry for CMS portal; renders `AdminPortalShell` |
| `src/app/globals.css` | Tailwind v4, Light/Gray/Dark + olive tokens, `.hx-glass*` + `.hx-spotlight` sheen, dual `feTurbulence` grain, WYSIWYG A4 print CSS |
| `src/app/favicon.ico` | Browser site icon |

### API Routes
| Path | Responsibility |
|---|---|
| `src/app/api/portfolio/route.ts` | `GET` public full `PortfolioData` JSON (`no-store`) |
| `src/app/api/auth/login/route.ts` | `POST` verify credentials, issue `hx_admin_session` cookie |
| `src/app/api/auth/logout/route.ts` | `POST` clear `hx_admin_session` cookie |
| `src/app/api/auth/me/route.ts` | `GET` inspect current admin session status |
| `src/app/api/auth/password/route.ts` | `POST` authenticated update of admin email/password + cookie reissue |
| `src/app/api/cms/settings/route.ts` | `PUT` authenticated merge/save of `profile`, `sectionVisibility`, `awardsMeta`, `contactOptions` |
| `src/app/api/cms/[collection]/route.ts` | `GET`/`POST`/`PUT` authenticated list, create, and reorder for all 15 `CollectionName` tables |
| `src/app/api/cms/[collection]/[id]/route.ts` | `PATCH`/`DELETE` authenticated single-item update/delete across collections |
| `src/app/api/cms/backup/route.ts` | `GET` JSON snapshot export; `POST` import snapshot or `resetToDemoSeed()` |
| `src/app/api/messages/route.ts` | `POST` public contact inquiry submission; `GET` authenticated inbox list |
| `src/app/api/messages/[id]/route.ts` | `PATCH`/`DELETE` authenticated mark read/unread or delete inquiry |
| `src/app/api/upload/route.ts` | `POST` authenticated image upload (<=5MB) to Vercel Blob or local `data/uploads/` |
| `src/app/api/uploads/[filename]/route.ts` | `GET` local disk upload file server (offline dev fallback) |

### Core Lib & Types
| Path | Responsibility |
|---|---|
| `src/types/portfolio.ts` | TypeScript interfaces for `ThemePreset`, `SurfaceMode`, `ResolvedSurface`, `PortfolioData`, `CollectionName`, domain models |
| `src/lib/surface-mode.ts` | Client hook `useSurfaceMode()` resolving `light`/`gray`/`dark` + secondary `system` OS listener & `localStorage` |
| `src/lib/cv-export.ts` | Executive RFC 6350 `.vcf` vCard builder/downloader and ATS-friendly plain-text CV formatter |
| `src/lib/db.ts` | Lazy `pg.Pool` + SSL normalization, `withTransaction`, advisory-locked schema init & auto-seeding |
| `src/lib/auth.ts` | Scrypt password verification, HMAC token sign/verify, `getAdminSession`, credential updates |
| `src/lib/portfolio-repo.ts` | Async PostgreSQL CRUD repository (`getPortfolioData`, collections, messages, backup import/reset) |
| `src/lib/seed-data.ts` | Canonical portfolio, CV, Vercel Blob media URLs, and brand/work seed dataset |

### Portfolio UI Components (`src/components/portfolio/`)
| Path | Responsibility |
|---|---|
| `src/components/portfolio/PortfolioApp.tsx` | Client shell managing `data-theme`, `data-surface`, ambient orbs, `.hx-spotlight` tracking, `CommandPalette`, and `ChapterRail` |
| `src/components/portfolio/Header.tsx` | Fixed glass nav, `⌘K` palette button, quick surface switcher, monogram, live IANA clock with olive dot, full-screen menu |
| `src/components/portfolio/CommandPalette.tsx` | Global `⌘K` / `Ctrl+K` launcher for section jumps, case studies, surfaces/themes, email copy, and vCard download |
| `src/components/portfolio/ChapterRail.tsx` | Top reading progress hairline and right-edge IntersectionObserver scroll-spy chapter navigation rail |
| `src/components/portfolio/HeroSection.tsx` | Adaptive corridor canvas/media backdrop, roles, olive availability indicator, `START A PROJECT` & `VIEW CV` CTAs |
| `src/components/portfolio/SelectedWorksSection.tsx` | Interactive project wheel, 16:10 showcase, olive tags, and 3-tab Executive Case Study Architecture modal |
| `src/components/portfolio/FeaturedSection.tsx` | Paginated 2-col featured highlights grid with mouse-follower arrow & olive badges |
| `src/components/portfolio/ServicesSection.tsx` | Interactive service tabs, crossfading backdrop, deliverables list, mini preview |
| `src/components/portfolio/ProcessSection.tsx` | 3-column `S1`–`S3` workflow cards |
| `src/components/portfolio/AboutCvSection.tsx` | Transparent portrait cutout (`object-top`), spinning seal, scroll-reveal bio, Exp/Edu/Certs tabs |
| `src/components/portfolio/TechStackSection.tsx` | Interactive Bento Capability Matrix with category filters, telemetry header, SVG radial mastery rings, and maturity tiers |
| `src/components/portfolio/BrandsSection.tsx` | Partner/product grid rendering official logos in frosted badges or text fallbacks |
| `src/components/portfolio/AwardsSection.tsx` | Auto-advancing impact milestone ticker, scroll-reveal statement, 6 showcase cards |
| `src/components/portfolio/TestimonialsSection.tsx` | Optional client quote carousel + animated IntersectionObserver impact metric counters |
| `src/components/portfolio/PricingSection.tsx` | Optional monthly/annual engagement tiers |
| `src/components/portfolio/FaqSection.tsx` | Expandable FAQ accordion |
| `src/components/portfolio/ContactSection.tsx` | Crosshair monogram + floating-label inquiry form posting to `/api/messages` |
| `src/components/portfolio/Footer.tsx` | Location/status footer, sitemap, social links, display watermark |
| `src/components/portfolio/LeftSettingsBar.tsx` | Slide-out Theme Studio (`Light`/`Gray`/`Dark` + secondary `System`), 5 accent palettes & trail toggle |
| `src/components/portfolio/CursorTrail.tsx` | Desktop canvas cursor aura dynamically colored per active `ThemePreset` & `ResolvedSurface` |
| `src/components/portfolio/ScrollRevealText.tsx` | Scroll-progress character opacity reveal synced to `--text-primary` / `--text-reveal-dim` |
| `src/components/portfolio/ScrollTopButton.tsx` | Floating scroll-to-top button after `420px` |

### Admin CMS & CV Components
| Path | Responsibility |
|---|---|
| `src/components/admin/AdminPortalShell.tsx` | Auth check bootstrapper (`data-surface="dark"`) switching between `AdminLogin` and `AdminDashboard` |
| `src/components/admin/AdminLogin.tsx` | Admin email/password login card calling `/api/auth/login` |
| `src/components/admin/AdminDashboard.tsx` | Full CMS studio: overview, profile/theme/surface mode, `Media & Backgrounds`, visibility, CRUD, inbox, backup |
| `src/components/admin/CollectionManager.tsx` | Schema-driven CRUD + drag/button reorder modal for all 15 CMS collections |
| `src/components/admin/ImageUploader.tsx` | URL input + file upload widget calling `/api/upload` |
| `src/components/cv/CvDocument.tsx` | Printable A4 CV with `Light`/`Gray`/`Dark`/secondary `Sys`, `PDF: Match Screen`/`White Paper`, `vCard`, & `Copy ATS` kit |

### Scripts & Root Config
| Path | Responsibility |
|---|---|
| `scripts/check-codebase-map.mjs` | Zero-dep governance validator (`npm run map:check`): 0 file drift, `<=250`-line budget, `CHANGELOG.md` & `AGENTS.md` checks |
| `AGENTS.md` | Next.js rules + mandatory Codebase Map & Audit Log maintenance protocol |
| `CODEBASE_MAP.md` | This compact architecture & file reference |
| `CHANGELOG.md` | Append-only chronological audit trail of repository, DB, and deployment changes |
| `next.config.ts` | Next.js config (`images.unoptimized: true`, Turbopack `@tailwindcss/turbopack` CSS loader) |
| `package.json` | Dependencies (`next`, `pg`, `@vercel/blob`, `@vercel/functions`, `lucide-react`) & npm scripts |
| `tsconfig.json` | TypeScript strict config & `@/*` -> `src/*` alias |
| `eslint.config.mjs` | Flat ESLint config extending `eslint-config-next/core-web-vitals` & `typescript` |

## PostgreSQL Schema (`hexagon-db`)

18 tables auto-initialized via advisory lock `724910384` in `src/lib/db.ts`:
- **Auth & Settings:** `users`, `site_settings` (`profile`, `sectionVisibility`, `awardsMeta`, `contactOptions`, `auth_secret`)
- **15 Collections:** `works`, `featured_items`, `services`, `process_steps`, `experiences`, `education`, `certifications`, `tech_stack`, `brands`, `awards`, `testimonials`, `metrics`, `pricing_plans`, `faqs`, `socials`
- **Inbox:** `messages`

## Key Invariants & Pitfalls

1. **Lazy DB Initialization:** Never call `getDb()` or `getPool()` at module top-level so `next build` succeeds without `DATABASE_URL`.
2. **Full-Row CMS Updates:** `PATCH /api/cms/[collection]/[id]` overwrites all columns of that row; always send the full merged item object.
3. **Syncing Seed & Live DB:** Updating `src/lib/seed-data.ts` does not alter existing Neon Postgres rows automatically; run `resetToDemoSeed()` (or edit via `/admin`) when changing canonical seed data.
4. **Valid IANA Timezone:** `profile.timezone` must be an IANA zone (e.g. `Africa/Lagos`, not `WAT`) for `Intl.DateTimeFormat` in `Header.tsx`.
5. **Preserve `AGENTS.md` Next.js Blocks:** Keep `nextjs-agent-rules` and `nextjs-agent-upgrade` blocks intact.

## Recent Changes (Last 10)

- **2026-12-11 (`pending`):** Redesigned `TechStackSection.tsx` as an Interactive Bento Capability Matrix (`#stackScroll`), added Global `⌘K` `CommandPalette.tsx`, `ChapterRail.tsx` scroll-spy + reading progress bar, 3-tab Executive Case Study Architecture modal, `.hx-spotlight` cursor lighting, and `cv-export.ts` (`vCard` + `Copy ATS`) on `/cv`.
- **2026-12-11 (`02ffaf0`):** Infused `.hx-glass*` frosted glassmorphism + fixed ambient olive/violet orbs, strengthened dual-layer SVG `feTurbulence` background grain (`.hx-bg-grain` + `.hx-grain-overlay`), expanded olive accents across all portfolio sections & `/cv`, and perfected `/cv` A4 WYSIWYG print preview (`PDF: Match Screen` / `White Paper` + enforced 2-column A4 print grid).
- **2026-12-10 (`b9d24dc`):** Added **Light**, **Gray**, and **Dark** primary surface modes + secondary **System** auto-follow mode (`src/lib/surface-mode.ts`), tactile SVG `feTurbulence` grainy texture overlay (`hx-grain-overlay` in `globals.css`/`layout.tsx`), semantic tokens across all portfolio sections, `/cv`, Header, Theme Studio, and CMS default surface setting.
- **2026-12-10 (`bafd322`):** Propagated active theme + olive accents to `CvDocument.tsx` & `CursorTrail.tsx`, persisted visitor `hx_theme` in `localStorage`, replaced remaining hardcoded purple shadows/text with CSS tokens, and hardened `scripts/check-codebase-map.mjs` (`<=250`-line budget, `CHANGELOG.md`, and `AGENTS.md` checks).
- **2026-12-10 (`46daacc`):** Infused Option A olive green dual-accents (`--accent-olive*`) + `olive` (`Olive Obsidian`) theme preset across CSS tokens, Theme Studio, `/admin`, and 8 portfolio components; added `CODEBASE_MAP.md`, `CHANGELOG.md`, `AGENTS.md` protocol, and `npm run map:check`.
- **2026-12-10 (`79aa785`):** Removed background from Samir's portrait (`samir-portrait.png`), optimized 9 organization logos (incl. 24MB `payzamfara` & `.avif` `sustyvibes`), created 4 branded work covers, updated `BrandsSection.tsx`/`AboutCvSection.tsx`/`AdminDashboard.tsx`, synced Neon Postgres, deployed to `https://samir.hexagon.com.ng`.
- **2026-12-10 (`b9861ef`):** Generated & uploaded 10 dark obsidian/violet backgrounds to Vercel Blob, added `Media & Backgrounds` tab in `AdminDashboard.tsx`, set `timezone: "Africa/Lagos"`, synced Neon Postgres.
- **2026-12-10 (`4ae1233`):** Populated Samirudeen Abdulateef's 2-page CV into Neon Postgres & `src/lib/seed-data.ts`; updated `src/app/layout.tsx` metadata; connected custom domain `samir.hexagon.com.ng`.
- **2026-12-10 (`862ed18`):** Migrated persistence from `node:sqlite` + local disk to PostgreSQL (`pg`) + `@vercel/blob`; provisioned Vercel project `hexagon-app`, Neon DB `hexagon-db`, and Blob store `hexagon-media`.
- **2026-12-10 (`fb192c6`):** Built HEXAGON portfolio, printable `/cv`, `/admin` CMS studio, and initial SQLite API; pushed to GitHub `Samirudeen/hexagon-app`.
