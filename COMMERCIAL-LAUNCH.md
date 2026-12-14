# Commercial Launch — Phase 01

> Historical implementation notes. Earlier implementations used Resend and Formspree. The current public inquiry form uses Cloudflare Pages Functions and D1. See the [current deployment instructions](OPERATIONS/DEPLOYMENT.md).

The commercial expansion is implemented in the existing Astro workspace. Production and preview were not deployed. Git metadata is unavailable in this workspace snapshot. The mounted `.git` directory is empty, so `git status` could not verify prior edits and no branch could be created. The release runbook includes branch creation in the real checkout.

## Delivered

- Reworked the homepage around the original Engineering the Future headline, company introduction, services, concept previews, established ventures, and free consultation. Reused the existing NTS visual system and official art.
- Added five dedicated service pages and three venture detail pages. Published all three website package scopes, revision allowances, optional maintenance prices, and extra-charge disclosures. Published AI receptionist starting rates and a provider-dependent capability list. IT, automation, and creative work use quotations.
- Added quote intake with package and service selection from the service pages, conditional website package selection, AI phone coverage and tasks, an optional on-site IT ZIP code, a custom Other option, all requested fields, optional completion date, privacy acknowledgment, browser validation, server validation, accessible field errors, and real notification processing. The existing Request a Solution route and endpoint continue to work.
- Added three responsive fictional business concepts with original CSS illustrations and interactive workflows. Cypress Ridge prepares a sample construction brief, Apex Finish calculates a sample price by vehicle class and package, and Third Chair previews a service and sample appointment. The text-only receptionist demonstrates hours, scheduling, and escalation with scripted replies. No demo requires personal data, calls a phone provider, or creates a booking.
- Added public Privacy Policy and Terms of Service page drafts, indexed commercial routes, titles, descriptions, canonical and Open Graph metadata, Organization and Service structured data, robots discovery, and a sitemap that excludes demonstration routes and the 404 page.
- Added optional Search Console verification and first-party analytics for page views, service CTA clicks, provider-accepted quotes, and UTM attribution. No npm packages were added.
- Prepared marketing copy and an internal operations toolkit. VEYRA is a future, independent integration with explicit human approvals for communication, money movement, contractual commitments, and destructive actions. No marketing content was published or sent.

## Files created

| Area | Files |
| --- | --- |
| Commercial site | `src/services.js`, `src/quote.js`, `src/concepts.ts`, `src/components/ServiceCards.astro`, `src/components/PortfolioCards.astro` |
| Pages | `src/pages/services/index.astro`, `src/pages/services/[slug].astro`, `src/pages/ventures/[slug].astro`, `src/pages/portfolio/index.astro`, `src/pages/portfolio/[slug].astro`, `src/pages/portfolio/receptionist.astro`, `src/pages/request-a-quote.astro`, `src/pages/privacy-policy.astro`, `src/pages/terms-of-service.astro` |
| Styles and browser scripts | `src/styles/concept.css`, `src/styles/concept-art.css`, `src/scripts/quote-form.ts`, `src/scripts/telemetry.ts` |
| Server and deployment | `functions/api/request-quote.js`, `functions/api/events.js`, `functions/_shared/forms.js`, `functions/_shared/analytics.js`, `public/_routes.json`, `.env.example` |
| Verification | `scripts/test-quotes.mjs` |
| Marketing | `MARKETING/BRAND-AND-PROFILES.md`, `MARKETING/CONTENT-CALENDAR.md`, `MARKETING/VIDEO-SCRIPTS.md`, `MARKETING/SALES-TOOLKIT.md` |
| Operations | `OPERATIONS/WORKFLOWS.md`, `OPERATIONS/COMMERCIAL-TEMPLATES.md`, `OPERATIONS/AGREEMENTS-DRAFT.md`, `OPERATIONS/VEYRA-ARCHITECTURE.md`, `OPERATIONS/DEPLOYMENT.md` |
| Report | `COMMERCIAL-LAUNCH.md` |

## Files modified

- `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/contact.astro`, and `src/pages/ventures.astro`
- `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ContactCTA.astro`, `src/layouts/Layout.astro`, and `src/styles/global.css`
- `functions/api/request-solution.js`, `public/_headers`, `astro.config.mjs`, `package.json`, and `README.md`
- Replaced `src/pages/services.astro` with the nested `src/pages/services/index.astro` at the same public URL.

## Verification

| Check | Outcome |
| --- | --- |
| Astro production build | Passed with 23 pages, both with and without optional configuration. |
| Astro diagnostics | Passed with zero errors, warnings, and hints. |
| Legacy request handler | Passed existing request tests, including validation and provider failures. |
| Quote and analytics handlers | Passed tests for input, origin, body size, spam verification, hostname/action matching, configurable delivery, rejection handling, HTML fallback, and conversion attribution. Provider responses were mocked. |
| Links, imagery and SEO | Verified 48 local targets across 23 generated pages, including anchor targets and responsive image candidates. Confirmed unique titles, descriptions, canonicals, Open Graph values, 18 indexable sitemap URLs, robots, Search Console tag, and Pages routing output. |
| Responsive and accessibility | Chromium checked each page at 320, 390, 820, and 1440 pixels. No horizontal overflow, missing built assets, broken internal links, or uncaught JavaScript errors were detected. The mobile menu’s opening and Escape handling passed. Automated axe WCAG A/AA checks at 390 pixels reported no violations. |
| Browser interactions | Exercised all three concept forms, receptionist scheduling simulation, and consultation client validation, package preselection, UTM carryover, error recovery, and success feedback with mocked API responses. |

## Security and release status

The quote endpoint accepts same-origin POST requests, bounds the streamed request body, validates the known fields, uses a honeypot and server-verified Turnstile, and keeps secrets on the server. Confirmation requires Resend acceptance. Final inbox delivery and bounces are tracked at the provider. Analytics stores campaign slugs and event dimensions without form contents or persistent identifiers. Content Security Policy permits the Turnstile origin on the quote route. The demo assets are original, with no third-party image licenses to maintain.

Before production, transfer the changes into the real Git checkout and create the branch. Configure Cloudflare Turnstile, verified Resend sender DNS and credentials, and the intended inbox. Test real Turnstile and inbox delivery on the Pages preview. Enable Search Console and Analytics Engine if wanted. Review legal pages, draft agreements, retention practices, and public claims with the appropriate owners. Live receptionist service requires selection and verification of the telephony provider, written usage allowances and overage terms, and approval before customer purchases. Verify contractor coverage before quoting on-site work.

Estimated incremental cost is **$0/month within current free-tier allowances**, excluding the existing domain and mailbox, usage upgrades, and any future telephony. Exact variables, commands, Pages configuration, provider limits, verification, release approval, and rollback are in the [deployment runbook](OPERATIONS/DEPLOYMENT.md).
