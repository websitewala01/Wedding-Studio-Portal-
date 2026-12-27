# Royal Wedding Studio V2 — Phase 1B Changelog (Date Availability Calendar & Custom Package Quote Estimator)

## Summary
Permanently integrated **Phase 1B** into **Royal Wedding Studio V2**: an interactive **Bespoke Package & Custom Quote Estimator** (`#rws-package-builder`) and a **Live Wedding Date Availability Calendar** (`#rws-availability-calendar`) synced directly with both `#booking-form` and the slide-over `#drawer-booking-form` + Phase 1A Booking CRM & WhatsApp handoff.

## Added
- `dist/phase1b-booking.css`: Royal Flow V2 native styling (`--ivory`, `--sandstone`, `--wine`, `--ink`, `--metal`) for the interactive Package & Custom Quote Builder and Date Availability Calendar.
- `dist/phase1b-booking.js`:
  - Interactive core package selector (Classic ₹15,000, Signature ₹17,000, Premium ₹19,000, Royal ₹23,000) + optional celebration add-ons (Pre-Wedding Photo & Film, Additional Celebration Day, Aerial Drone Cinematography, Same-Day Highlight Reel, Extra Luxury Printed Album, Vehicle / Property Reel) with instant transparent INR estimate calculation.
  - One-click **Reserve This Plan** and **WhatsApp Estimate** handoff that pre-fills the booking form / Enquiry Drawer and notes.
  - Interactive monthly **Date Availability Calendar** (`rws.bookedDates.v1`) with Open / Limited / Booked status states, click-to-select date syncing into `#bk-date` and `#dr-date`, Admin toggle mode (`window.RWSPhase1B`), and optional Firestore sync hook.
- `rollback-pre-phase1b/dist/index.html` + `ROLLBACK-PRE-PHASE1B.md`: One-step rollback backup.

## Modified
- `dist/index.html`: Linked `phase1b-booking.css` and `phase1b-booking.js`, mounted `#rws-package-builder` in `#packages`, and mounted `#rws-availability-calendar` in `#book`.

## Preserved Unchanged
- Phase 1A Booking CRM, WhatsApp handoff, and `firestore.rules`.
- Ambient Falling Feathers (`dist/feathers.css`, `dist/feathers.js`, `dist/feathers/*.webp`).
- Instrument Serif editorial headings + `Studio Hindi` fallback.
- 3-Zone Morphing Editorial Navbar, Language Quick-Toggle, and Slide-Over Enquiry Drawer.
- Style B 10-chapter interactive hero (`dist/style-b-hero/` + `assets/style-b-originals/`), Royal Flow V2 5 themes, 7 scroll-driven SVG wave transitions, core pricing, Admin Dashboard, Client Gallery Portal (`gallery-service="device"`), and disabled background music state.
