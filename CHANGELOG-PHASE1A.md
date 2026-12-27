# Royal Wedding Studio V2 — Phase 1A Changelog (Booking CRM, WhatsApp Handoff & Firestore Rules)

## Summary
Permanently integrated **Phase 1A** into **Royal Wedding Studio V2**: persistent booking inquiry storage & CRM pipeline, WhatsApp handoff with editable studio contact settings, and hardened Firestore security rules updated for Royal Flow V2 themes, booking contact settings, and validated public inquiry creation.

## Added
- `dist/booking-crm.js`: Persistent booking inquiry store (`rws.inquiries.v1`) and editable studio contact settings (`rws.bookingContact.v1`) with `RWS-YYYY-XXXX` reference IDs, lead status workflow (`new`, `contacted`, `confirmed`, `archived`), WhatsApp deep-link message builder, and cloud Firestore sync hooks (`window.studioFirebase.bookingContact` / `inquiries`).
- `rollback-pre-phase1a/`: Backup of pre-Phase-1A `dist/index.html` and `firestore.rules`.
- `ROLLBACK-PRE-PHASE1A.md`: One-step rollback guide.

## Modified
- `dist/index.html`: Linked `dist/booking-crm.js`, connected both `#booking-form` and the slide-over `#drawer-booking-form` to the persistent CRM + WhatsApp handoff flow, and integrated the Inquiries CRM & WhatsApp Contact Settings panel into the studio management UI.
- `firestore.rules`:
  - Updated `/siteSettings/themePalette` allowed keys from legacy names to Royal Flow V2 keys (`royal`, `botanical`, `heritage`, `blush`, `palace`).
  - Added `/siteSettings/bookingContact` (public `get`, admin-only `create`/`update` with strict phone, city, and prefix validation).
  - Added `/inquiries/{inquiryId}` (validated public `create` restricted to `status == 'new'`; admin-only `get`, `list`, `update`, `delete`).

## Preserved Unchanged
- Style B 10-chapter interactive miniature celebration hero (`dist/style-b-hero/` + `assets/style-b-originals/`).
- 3-Zone Morphing Editorial Navbar, Language Quick-Toggle, and Slide-Over Enquiry Drawer.
- Instrument Serif editorial display typography + `Studio Hindi` Devanagari fallback.
- Ambient Falling Feathers overlay (`dist/feathers.css`, `dist/feathers.js`, `dist/feathers/*.webp`).
- All 5 Royal Flow V2 themes, all 7 scroll-driven SVG wave transitions, pricing (Classic ₹15,000, Signature ₹17,000, Premium ₹19,000, Royal ₹23,000), Admin Dashboard, Client Gallery Portal (`gallery-service="device"`), and disabled background music state.
