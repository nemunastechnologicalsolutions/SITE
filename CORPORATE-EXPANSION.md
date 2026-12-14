# Corporate website expansion

## Executive summary

Nemunas now presents NTS Technology Solutions and WEARESANE Production & Media as two ways to hire the company. The corporate site uses the existing dark brand, logo artwork, Astro framework, and Cloudflare Pages configuration. Commercial production inquiries stay on nemunasts.com. WEARESANE’s creator platform remains a separate initiative in development. The expansion is prepared locally for founder review.

## Repository assessment

The workspace is `/home/ntsdev/projects/nts-website` on `NTS-DEV-01`, running Ubuntu under WSL2. Installed Node is 22.22.1 and Astro is 7.4.1. Source inspection confirmed the static build, sitemap integration, existing inquiry APIs, email transport helper, analytics binding, and Cloudflare headers and routing. Public HTTP and DNS checks confirmed Cloudflare serves the domain and hosts its nameservers. Existing project documentation records the Pages project and GitHub connection. Cali Harrison’s title was supplied in the founder directive.

The development snapshot has an empty mounted `.git` directory. The separately mounted Git checkout of the same repository was clean and pointed to `a94adec`, the verified GitHub `main` at inspection. The rollout patch is prepared on a temporary local `corporate-expansion` branch based on that commit. The working checkout and marketplace repository were left intact.

## Pages and functionality

| Route | Implementation |
| --- | --- |
| `/` | Modernized copy and paths to both service divisions, portfolio demos, ventures, and Start a Project |
| `/solutions/` | Website work, software, AI and automation, and IT with project-based calls to action |
| `/production/` | WEARESANE mark, production categories, combined web and media work, and conditional original-media portfolio |
| `/contact/` | Centralized inquiry with allowlisted URL preselection, conditional production and technology inputs, privacy acknowledgment, and submission feedback |
| `/ventures/` and detail routes | WEARESANE creator platform and production offering, and experimental VEYRA and AVENOR initiatives |
| `/about/` | Emerging-company positioning, mission, capabilities, and founder leadership |
| `/privacy/`, `/terms/` | Canonical privacy and terms, plus redirects from older URLs |
| `/services/`, legacy detail pages, and `/portfolio/` | Service directory, project-based detail pages, and preserved fictional demos |

Navigation uses a labeled mobile disclosure, active-page indicators, and a Start a Project CTA. Built pages use canonical and Open Graph tags, organization and service structured data, robots, and sitemap discovery. Redirects and demonstration detail pages are excluded from the sitemap. No fixed commercial pricing is displayed.

## Inquiry storage, delivery, and security

The Pages Function accepts same-origin POSTs, enforces a streamed 48 KB limit, validates allowlisted inputs and field lengths, rejects honeypot hits, and verifies Turnstile tokens against the hostname and inquiry action. It stores inquiries in D1 with a UUID, UTC timestamp, service category, structured contact and project information, and a new-inquiry stage. Parameterized SQL enforces a 15-minute duplicate and rate window. The rate key is a secret-keyed hash, with no raw address stored in the inquiry. The public endpoint has no retrieval capability.

Optional Resend notifications use a validated Reply-To and an environment-configured internal destination. Delivery runs after the D1 write, with status recorded for authorized operators. The database retains the inquiry if notification fails. The review build defaults to a contact fallback unless the public widget key is set. The Function fails closed when abuse protection or storage is unavailable.

## Portfolio and remaining configuration

No authorized original photography or video was present. The gallery uses an empty content manifest and hides itself until approved works are added. The component supports optimized WebP photography, responsive sizes, a keyboard-accessible image viewer, video controls, and caption tracks. The [portfolio guide](OPERATIONS/PORTFOLIO.md) documents exact directories, metadata, and accepted formats. Bring verified corporate social URLs before adding them to the footer. Confirm legal copy, provider access, recipients, and retention with the founder.

Use the [Cloudflare release and inquiry operations guide](OPERATIONS/DEPLOYMENT.md) to configure separate D1 and Turnstile resources, run the migration, bind the database, and optionally enable Resend. Remote D1, real Turnstile challenges, and actual email delivery require configured deployment environments and remain unverified. No prospect was contacted.

## Verification

- `npm run check` and `npm run build` succeeded. The output included all requested pages, old-route redirect HTML, and the sitemap.
- `npm run test:requests`, `npm run test:quotes`, and `npm run test:inquiries` passed. The inquiry suite used the actual SQL migration with SQLite and mocked external services for validation, spam rejection, atomic duplicate handling, rate limits, notification formatting and failures, and allowlisting.
- Chromium checked generated routes at 320, 375, 390, 768, 1024, and 1440 px. Coverage included horizontal overflow, mobile menu and Escape, internal targets, automated axe WCAG A/AA checks, conditional fields, preselection, and error recovery with mocked backend responses. A separate temporary fixture build verified optimized images, keyboard lightbox interaction and focus return, and WebM playback.

Run locally:

```sh
npm run build
npm run preview -- --port 4321
```

Open `http://localhost:4321/`. The exact preview-to-production sequence, environment controls, storage retrieval, and smoke test steps are in the [deployment guide](OPERATIONS/DEPLOYMENT.md). Leave the live site in place until review and configuration are complete.

## Source inventory

**Created** `CORPORATE-EXPANSION.md`, `OPERATIONS/PORTFOLIO.md`, `functions/api/inquiries.js`, `migrations/0001_inquiries.sql`, `scripts/test-inquiries.mjs`, `src/inquiry.js`, `src/components/ProductionPortfolio.astro`, `src/components/ServiceDivisions.astro`, `src/content/production-portfolio.json`, `src/pages/solutions.astro`, `src/pages/production.astro`, `src/pages/privacy.astro`, `src/pages/terms.astro`.

**Modified** `.env.example`, `astro.config.mjs`, `package.json`, `public/_headers`, `public/_redirects`, `functions/api/events.js`, `scripts/test-quotes.mjs`, `src/config.ts`, `src/services.js`, `src/quote.js`, `src/styles/global.css`, `src/layouts/Layout.astro`, `src/scripts/quote-form.ts`, `src/scripts/telemetry.ts`, header/footer/CTA/service card components, homepage, about, contact, service directory and detail, portfolio index and demonstration link, and venture overview/detail pages. Documentation updates include `README.md`, `COMMERCIAL-LAUNCH.md`, `REQUEST-SOLUTION.md`, and `OPERATIONS/DEPLOYMENT.md`.

**Consolidated** legacy request, privacy, and terms page source into the canonical routes and retained the public URLs as redirects.

**Dependencies** No dependency changes.
