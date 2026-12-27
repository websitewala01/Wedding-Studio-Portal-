# Royal Wedding Studio — Ambient Falling Feathers Release Changelog

## Summary
Permanently integrated the approved **Ambient Falling Feathers** overlay into **Royal Wedding Studio V2** (on top of the 3-Zone Morphing Navbar, Slide-Over Enquiry Drawer, Instrument Serif editorial headings, Style B hero, Royal Flow V2 5-theme system, and 7 SVG wave transitions).

## Added
- `dist/feathers.css`: Fixed non-blocking (`pointer-events: none`) GPU-composited overlay layer (`z-index: 42`) with `prefers-reduced-motion` auto-disable and smooth fade toggle.
- `dist/feathers.js`: Smooth `requestAnimationFrame` ambient falling physics (vertical drift, gentle horizontal sine-wave sway, subtle 3D flutter rotation, depth blur/opacity variation, automatic pause on hidden tab via `visibilitychange`, and `localStorage` persistence for `rws.feathers.enabled`).
- `dist/feathers/feather-burgundy.webp`, `dist/feathers/feather-blush.webp`, `dist/feathers/feather-blue.webp`: Lightweight transparent WebP feather cutouts.
- `rollback-pre-feathers/dist/index.html` + `ROLLBACK-PRE-FEATHERS.md`: One-step rollback backup.

## Modified
- `dist/index.html`: Linked `feathers.css` and `feathers.js`, and added the **Feathers on/off** toggle (`#feathers-toggle`) inside **Menu → Preferences**.

## Preserved Unchanged
- 3-Zone Morphing Navbar, EN/हिं/HI quick-toggle, and Slide-Over Enquiry Drawer.
- Instrument Serif editorial headings with `Studio Hindi` fallback.
- Style B 10-chapter hero (`dist/style-b-hero/` + `assets/style-b-originals/`), Royal Flow V2 5 themes, 7 scroll-driven SVG wave transitions, pricing (Classic ₹15,000, Signature ₹17,000, Premium ₹19,000, Royal ₹23,000), Admin Dashboard, Client Gallery Portal (`gallery-service="device"`), and disabled background music state.
