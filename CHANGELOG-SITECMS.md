# Royal Wedding Studio V2 — Full-Website English Site Content CMS Changelog

## Summary
Permanently integrated an **English-only Full-Website Content & Media CMS** (`dist/admin/site-cms.html` + `dist/site-cms-runtime.js`) into **Royal Wedding Studio V2**, enabling direct editing of headings, copy, pricing, package names, contact lines, social links, logo, and ceremony cover photos across the entire website from the Admin Dashboard.

## Added
- `dist/site-cms-runtime.js`: Zero-dependency live hydration engine (`window.RWSSiteCMS`, persisted in `localStorage` under `rws.siteContent.v1` with cross-tab sync and optional Firestore `/siteSettings/siteContent` sync). Hydrates Brand/Navbar, Style B Hero, Photography Gallery, 3D Album, Wedding Films & Reels, Packages & Pricing (cards + booking dropdowns), Photo Selection, Freelance Reels tabs, Booking section, Slide-Over Enquiry Drawer, About page, Footer, and ceremony cover images.
- `dist/admin/site-cms.html`: Clean, 100% English-only Royal Flow V2–styled 9-tab CMS console with image upload (auto-compressed WebP), live Save & Publish, JSON Export/Import backup, and Reset Defaults.
- `rollback-pre-sitecms/` + `ROLLBACK-PRE-SITECMS.md`: One-step rollback backup of pre-CMS `dist/index.html`, `dist/admin/dashboard.html`, and `firestore.rules`.

## Modified
- `dist/index.html`: Linked `<script defer src="site-cms-runtime.js"></script>`.
- `dist/admin/dashboard.html`: Added **Site Content CMS** (`site-cms.html`) link in the Admin sidebar under Workspace.
- `firestore.rules`: Added `match /siteSettings/siteContent` (public read, `studioAdmin()` write).

## Preserved Unchanged
- All Phases 1A/1B/1C, 2, 3, 4, 5 features, Style B hero, 3-zone morphing navbar, Enquiry Drawer, Instrument Serif headings, Ambient Feathers, 7 scroll-driven SVG waves, 5 Royal Flow V2 themes, `gallery-service="device"`, and disabled background music state.
