# Nemunas Technological Solutions — corporate website v0.1

A static Astro website for Nemunas Technological Solutions, LLC.
The centralized contact form uses a Cloudflare Pages Function backed by D1, with optional Resend notifications. Analytics are optional. The site uses local fonts.
The site has no dependency on VEYRA or AVENOR systems.

## Requirements and local development

Use Node.js 22 LTS (22.22 or newer) with npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro, normally http://localhost:4321.
The development server binds to all interfaces to support local device review.
If port 4321 is busy Astro may select the next available port.

```sh
npm run check
npm run build
npm run preview
```

`npm run check` checks Astro and TypeScript. `npm run build` generates only static
files in `dist/`, including all pages, a sitemap, and a 404 page. `preview` serves
the production output locally. Stop a foreground server with Ctrl+C.
If Astro reports a background server, use `node scripts/astro.mjs dev stop`
from this project directory.

If this WSL environment resolves `npm` to the Windows installation, invoke it with
Linux Node instead: `node '/mnt/c/Program Files/nodejs/node_modules/npm/bin/npm-cli.js' ci`.
Use the same prefix in place of `npm` for other commands. A native Linux Node/npm
installation is recommended for normal development.

## Content and configuration

- `src/config.ts`: company identity, verified contact information, logo path, and venture content.
- `src/pages/`: Home, About, Ventures, Services, Contact, and 404.
- `src/components/`: shared navigation, footer, buttons, venture cards, page headers, and CTA.
- `src/layouts/Layout.astro`: SEO metadata, canonical URLs, global layout.
- `src/styles/global.css`: responsive design, focus states, and reduced-motion support.
- `scripts/astro.mjs`: cross-platform Astro launcher with tooling telemetry disabled.
- `public/`: assets copied directly to the build, plus Cloudflare security headers.

### Official contact and remaining owner details

Official contact details are configured in `src/config.ts`: email
`NemunasTechnologicalSolutions@gmail.com`, phone `(732) 239-3230` with telephone
URI `tel:+17322393230`, and website `https://nemunasts.com`. The Contact page,
footer, shared CTAs, Contact SEO description, and Organization structured data
use that source. Authorized staff can retrieve inquiries from D1. Optional notifications go to the configured internal recipient. No street address has
been supplied or added. See `CONTACT-UPDATE.md` for verification.

1. **Founder story:** the About page uses only supplied company facts. No founder
   biography or achievements are invented. Add a verified biography if desired.
2. **Launch review:** confirm service descriptions, inquiry availability, legal name,
   and venture status. No release dates, clients, certifications, or results are claimed.

### Official branding

All four supplied logos are integrated. Corporate blue/green remain global;
AVENOR's orange/red, VEYRA's purple/blue, and WEARESANE's existing monochrome
identity are scoped to their venture cards and sections. WEARESANE's external
website is configured as `https://wearesane.co/`.

Original files in `public/brand/` are unchanged. Responsive WebP copies, an
actual-emblem favicon, and an updated PNG social preview are included. See
`public/brand/README.md` for the asset mapping and optional regeneration command.
See `BRAND-REVIEW.md` for the integration history and `LAUNCH-REVIEW.md` for
the latest readiness audit. Header and footer both use the transparent NTS emblem.
Geographic marketing copy has been removed; the factual base location remains on About.

If the canonical domain changes, update `astro.config.mjs`, `src/config.ts`, and
`public/robots.txt` together. Static metadata updates require a rebuild.

## Cloudflare Pages deployment

Use the existing `nts-website` Cloudflare Pages project connected to `nemunastechnologicalsolutions/SITE`. Set the build command to `npm run build`, output to `dist`, and `NODE_VERSION` to `22.22.1` or a compatible release. Review and test a preview before merging to the production branch.

Deploy the root `functions/` directory and configure the D1 binding and Turnstile credentials for the centralized public inquiry form. Cloudflare applies headers and redirects from `public/`; Astro's local server does not apply those files as Cloudflare rules. See [deployment instructions](OPERATIONS/DEPLOYMENT.md).

## Review checklist

Review `/`, `/about/`, `/ventures/`, `/services/`, `/contact/`, and an unknown path.
Check keyboard navigation, skip link, narrow-screen Menu and Escape handling,
reduced-motion preference, logo replacement, contact details, and metadata.

A list of source files is in `FILES.md`; generated dependencies/build artifacts
are excluded. No files in other projects are required or modified.

## Verification at handoff

- Astro / TypeScript check: zero errors, warnings, or hints.
- Static production build: five pages plus custom 404 and sitemap.
- Dependency audit after upgrading Astro: zero known vulnerabilities.
- Chromium: all five pages at 320, 390, 768, and 1440 pixels, without horizontal overflow or page errors.
- Mobile navigation open / Escape, unknown-path 404, and built local links verified.
- Desktop and mobile screenshots visually reviewed.
- Final static output checked with production security headers; mobile navigation passes.

Browser tooling was kept in `/tmp`; it is not a site dependency.

## Commercial launch

The commercial site offers service detail and pricing pages, a portfolio, and a centralized project inquiry form. See [deployment instructions](OPERATIONS/DEPLOYMENT.md) the [portfolio guide](OPERATIONS/PORTFOLIO.md), and the [expansion report](CORPORATE-EXPANSION.md).
