# Official brand integration — 2026-10-20

Historical integration record. `LAUNCH-REVIEW.md` documents the subsequent
transparent header/footer update and removal of geographic marketing copy.

Updated the existing NTS site without replacing its architecture or redesigning
its pages. All four required logos were present and identifiable. Original PNGs
remain unchanged. No dependencies, backend integrations, deployment, or DNS changes
were introduced. No files in VEYRA or another project were modified.

## Integrated artwork and identities

- **NTS:** supplied horizontal lockup in desktop navigation and footer; genuine
  standalone N emblem at compact breakpoints, in the homepage diagram, and on About.
  The supplied white background of the full lockup is retained for readable dark
  lettering; no recoloring or CSS filters are used. Corporate blue `#0057B8`, green
  `#1E8E3E`, and the dark `#0B1018` background remain the main website identity.
- **AVENOR:** genuine orange-red artwork on its home card and Ventures section;
  scoped `#FF6A00` / `#D6341F` gradients, borders, status indicators, and hover/focus
  accents. Category is Intelligent Hardware; status remains In development.
- **VEYRA:** genuine purple-blue artwork in both locations; scoped `#8A5CFF` /
  `#B983FF` accents with electric-blue detail. Category is Artificial Intelligence;
  status is Early software prototype.
- **WEARESANE:** supplied monochrome artwork remains unchanged in identity. Its
  Ventures section links to `https://wearesane.co/`, announces the new tab, and uses
  `noopener noreferrer`. The destination was supplied by the owner; external site
  availability was not tested.
- **Favicon and social:** actual NTS emblem replaces the typographic favicon.
  32/48px PNG icons, Apple touch icon, and scalable SVG fallback are included. The
  existing social composition now incorporates the genuine NTS emblem.

Temporary wordmarks and geometric venture-logo placeholders were removed from
rendered pages. Navigation, button destinations, headings, page structure,
animations, reduced-motion rules, and existing functionality are preserved. The
mobile venture cards use a full-width logo slot to keep complete approved lettering
readable rather than shrinking it into the former decorative-icon column.

## Delivery and accessibility

- Reusable `CorporateLogo.astro` and `VentureLogo.astro` components.
- Explicit dimensions, contained images, responsive sources, and reserved slot sizes.
- Eager/high-priority header logo; lazy footer and venture artwork.
- Meaningful alternative text and unchanged keyboard focus behavior.
- Lossless WebP variants at appropriate widths; originals retained for reference.
- Only wholly transparent margins are removed, with all visible pixels retained.
- Smallest variants of the five delivery assets total 218,334 bytes versus
  4,157,378 bytes for their originals (approximately 95% smaller). This is an asset
  comparison, not a measured whole-page transfer reduction. Each variant's visible
  RGBA channels were checked against the proportionally resized source artwork
  for the smallest delivery size; they match exactly.
- No new packages: the optional manual optimizer uses Sharp from the installed
  Astro toolchain. Normal production builds consume committed optimized assets.

See `public/brand/README.md` and `optimized/manifest.json` for mapping, dimensions,
transparent crop bounds, source files, and regeneration instructions.

## Verification

- Astro/TypeScript: **0 errors, 0 warnings, 0 hints**.
- Successful static production build: all five pages, custom 404, and sitemap.
- Chromium review of all pages at 320, 375, 390, 401, 430, 600, 760, 768, 820,
  1024, 1050, 1051, 1100, 1440, and 1920 pixels: **75 combinations**.
- **270 image decodes** across those combinations; images load with meaningful
  alt text, positive reserved dimensions, and contained proportions.
- No intersecting content text rectangles, horizontal overflow, or rendered
  placeholder wordmarks/icons across those screen sizes.
- **207 internal link/button clicks** across phone, tablet, and desktop. Header,
  footer, venture cards, services, and CTA destinations continue to work.
- Normal/reduced-motion Ventures scrolling at **56 positions/configurations**:
  section positions and sizes remain stable, headings remain unique.
- Reduced-motion hover transforms/transitions and smooth-scroll settings checked.
- Mobile menu Escape and breakpoint reset, plus 404 behavior, checked.
- **15 production page/viewport combinations** served with the Cloudflare security
  headers: delayed logo downloads caused no measured section layout shifts;
  mobile menu and venture anchors work; no JavaScript or CSP errors.
- All built local links, icons, images, and `srcset` sources resolve.
- Desktop, tablet, and phone screenshots captured; representative Home, About,
  Ventures, and social-card screenshots visually reviewed.

Local browser scripts/screenshots are in ignored `.qa/`, excluded from the static
site. Browser checks used Chromium; Safari/Firefox were not tested.

## Remaining inputs and local review

No required logo is missing or ambiguous, and no brand-integration defect remains
from the checks above. Verified contact details remain pending; the Contact page
intentionally retains its coming-soon notice. Final owner approval of the site is
still needed before a future launch.

The existing development server responds at **http://localhost:4321/**.
If it is stopped, run `npm run dev` from this project. See README for the Linux
Node invocation if this WSL environment resolves npm to the Windows installation.
Nothing has been deployed, published, or changed in GoDaddy/Cloudflare DNS.
