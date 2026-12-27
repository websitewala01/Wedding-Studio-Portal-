# Royal Wedding Studio V2 — Phase 3 Changelog (Reusable Couple Memory/Invite Microsite & Guest QR Gallery)

## Summary
Permanently integrated **Phase 3** into **Royal Wedding Studio V2**: a reusable, data-driven **Couple Memory & Digital Invite Microsite Engine** paired with an **Event Guest QR Gallery** (with moderated guest wishes, invite/memory mode toggle, RSVP, QR code generator, and subtle studio attribution lead footer), bound natively to Royal Flow V2 tokens and Instrument Serif editorial typography.

## Added
- `dist/phase3-microsite.css`: Royal Flow V2 native styling (`--ivory`, `--sandstone`, `--wine`, `--ink`, `--metal`) for the Couple Memory/Invite Microsite showcase, live fullscreen microsite modal/engine, Guest QR Gallery pass, and moderated wishes wall.
- `dist/phase3-microsite.js`: Reusable couple microsite data engine (`#rws-phase3-section` + interactive launcher), Pre-Wedding Digital Invite ↔ Post-Wedding Memory Book mode switch, event schedule/map/RSVP handling, Guest QR Gallery code generator & view-only guest mode, moderated guest wishes, and subtle studio lead-conversion footer.
- `rollback-pre-phase3/dist/index.html` + `ROLLBACK-PRE-PHASE3.md`: One-step rollback backup.

## Modified
- `dist/index.html`: Linked `phase3-microsite.css` and `phase3-microsite.js` and mounted the Phase 3 Couple Microsite & Guest QR Gallery experience.

## Preserved Unchanged
- Phase 2 Live Client Gallery Portal & Cloudflare Worker/R2 deployment readiness (`dist/gallery/`, `cloudflare-worker/`, `gallery-service="device"` default).
- Phase 1A (Booking CRM & WhatsApp Handoff + `firestore.rules`), Phase 1B (Package Builder & Date Availability Calendar), Phase 1C (Local SEO, JSON-LD, FAQ, `robots.txt`, `sitemap.xml`).
- Ambient Falling Feathers (`dist/feathers.*`), Instrument Serif typography, 3-Zone Morphing Editorial Navbar + Slide-Over Enquiry Drawer, Style B 10-chapter interactive hero, 5 Royal Flow V2 themes, 7 scroll-driven SVG wave transitions, core pricing, Admin Dashboard, and disabled background music state.
