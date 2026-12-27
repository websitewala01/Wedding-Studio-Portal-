# Royal Wedding Studio V2 — Release Changelog

## Summary
Official **Royal Wedding Studio V2** release combining:
1. **3-Zone Morphing Editorial Navbar** (`#rws-site-header` + `#main-pill-nav`): Left Studio Name wordmark (auto-switches to contextual `← Back` on About Us), Center Royal Flow V2 warm translucent morphing pill with 6 links (`Stories`, `Albums`, `Films`, `Packages`, `Reels`, `About Us`), `Book a date` CTA, scroll-compact `Booking 2026–27` status pill + hover/focus re-expand, adaptive dark-section contrast (`.rws-nav-dark`), Right 3 circular controls (`EN / हिं / HI` quick-toggle, Royal Flow V2 Theme Palette, Fullscreen Menu), and Right-Side 560px Slide-Over Enquiry Drawer (`#enquiry-drawer`).
2. **Instrument Serif Editorial Display Typography**: Loaded Google Fonts `Instrument Serif` (Regular 400 + Italic 400) with Serein Wealth-inspired tight editorial `0.96` leading and crisp natural italic emphasis across the Style B hero headline, chapter titles, all main section `<h2>` headings, Enquiry Drawer title, About Us headlines, and fullscreen menu links, with seamless `Studio Hindi` Devanagari fallback and clean sans-serif body/UI/prices.

## Rollback Copies Preserved
- `rollback-pre-instrument-serif/dist/`: Pre-font backup of `dist/index.html` and `dist/studio-navigation.css`.
- `rollback-v16/dist/` + `ROLLBACK-V16.md`: Pre-navbar-redesign backup of `dist/index.html`, `dist/studio-navigation.css`, and `dist/studio-copy.js`.
- `rollback-v15/dist/` + `ROLLBACK-V15.md` + `dist/wedding-hero/`: Pre-Style-B-hero backup.

## Preserved Unchanged
- Style B 10-chapter interactive miniature celebration hero (`dist/style-b-hero/` + `assets/style-b-originals/`).
- Royal Flow V2 5-theme palette system (`royal`, `botanical`, `heritage`, `blush`, `palace`).
- All 7 scroll-driven SVG Bézier wave transitions.
- Wedding Packages pricing (Classic ₹15,000, Signature ₹17,000, Premium ₹19,000, Royal ₹23,000), Admin Dashboard, Client Gallery Portal (`gallery-service="device"`), and disabled background music state.

## Scroll Reveal & Video Catalog Reliability Fixes (Permanently Integrated)
- Upgraded `.reveal-up` `IntersectionObserver` in `dist/index.html` with viewport scroll-check + failsafe (`window.__rwsRevealCheck`) so no sections ever stay hidden.
- Added immediate `.reveal-up` visibility trigger inside `showAboutPage()`.
- Added `window.__RWS_VIDEO_BUNDLE__` support and graceful `.catch()` fallback for Freelance Reels tabs when dynamic imports fail offline.
- Wired Hero `Enquire` CTA (`#sb-cta-enquire`) to open the right-side Slide-Over Enquiry Drawer (`data-enquiry-open`).
