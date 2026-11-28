# NTS website review — 2026-10-20

Historical pre-integration review. Branding and logo status below are superseded
by `BRAND-REVIEW.md`; all supplied logos are now integrated.

Reviewed and patched the existing Astro site. The dark corporate styling,
blue-green palette, content, page structure, and dependency versions are preserved.
No deployment or DNS changes were made.

## Findings and fixes

- No overlapping or duplicated venture text was reproduced. This checkout has
  no scroll-triggered reveal animations or cloned text; its motion consists of
  smooth anchor scrolling and hover effects.
- The long WEARESANE heading made its tablet column wider than the other venture
  columns. Constrained both grid tracks and made heading size responsive so the
  descriptions align consistently without crowding.
- Escape previously moved focus even when the menu was closed. It now closes and
  returns focus only when the disclosure is open.
- Mobile menu state now resets across the desktop breakpoint. Clicking outside
  the header closes the dropdown. Its position follows the header's actual height.
- Reduced motion already disabled transitions, animations, smooth scrolling, and
  card/button hover translation. Service rows now also retain their padding on
  hover under reduced motion, avoiding abrupt text repositioning.
- Both logo slots share proportional image containment and responsive maximum
  width. Header and footer use `company.logo` from `src/config.ts`; instructions
  in `public/brand/README.md` describe the supplied-asset workflow. No logo was invented.

## Verification

- All five pages measured at widths of 320, 375, 390, 401, 430, 600, 760, 768,
  820, 1024, 1100, 1440, and 1920 pixels. No horizontal overflow or intersecting
  content text rectangles was found.
- 207 actual link/button clicks across mobile (390), tablet (820), and desktop
  (1440), including header/footer links, CTAs, venture anchors, and service links.
  Destination paths and anchors matched.
- Ventures checked at seven scroll positions at each of four widths in both
  normal and reduced-motion modes (56 combinations). Each venture heading
  remained unique; section position, height, and text stayed stable during scrolling.
- Mobile menu open/close, Escape/focus return, click outside, breakpoint resize,
  desktop Escape focus preservation, and keyboard skip link checked.
- Reduced-motion scroll behavior, transition durations, animation names, and
  hover transforms checked using browser media emulation.
- Logo CSS checked with a wide existing image injected only into browser DOM;
  it stayed contained in narrow header/footer slots. Official assets remain absent.
- Desktop, tablet, and mobile Ventures screenshots visually inspected.
- TypeScript/Astro check: zero errors, warnings, or hints. Static production build
  succeeds with all five pages, custom 404, and sitemap.
- Built local links, assets, and fragment destinations resolve. Production scripts
  remain external for the Content Security Policy. Static production pages and
  mobile menu checked with the Cloudflare headers applied; no CSP or script errors.

Browser checks used Chromium. Safari and Firefox have not been tested. Temporary
browser tooling and screenshots are under `/tmp/nts-browser-qa`, not site dependencies.

## Remaining owner inputs

Official logo assets, approved favicon/social branding, and verified contact details
are still pending. Contact intentionally displays its coming-soon notice and has
no mailto link until a real address is configured. The reported scroll duplication
could not be reproduced in this checkout and browser.

## Changed files

- `src/components/Header.astro`
- `src/components/Footer.astro`
- `src/styles/global.css`
- `public/brand/README.md`
- `FILES.md` (added this report to the inventory)
- `REVIEW.md` (this report)
