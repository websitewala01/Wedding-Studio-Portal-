# Royal Wedding Studio V2 — Phase 2 Changelog (Live Client Gallery Portal & Cloudflare Worker/R2 Readiness)

## Summary
Permanently integrated **Phase 2** into **Royal Wedding Studio V2**: upgraded the Private Client Gallery Portal launcher & storage layer to support seamless switching between local Device Mode (`device`), Cloudflare Custom Domain (`same-origin`), and Firebase Hosting + Worker URL (`https://<worker>.workers.dev`) without breaking local previews, plus added deployment tooling and CORS/cookie readiness for the Cloudflare Worker & R2 backend.

## Added
- `GALLERY-DEPLOY-GUIDE.md`: Step-by-step staging and production deployment guide for Cloudflare R2, Durable Objects, `ALLOWED_ORIGINS`, Worker secrets, and switching `meta[name="gallery-service"]`.
- `cloudflare-worker/deploy-gallery.sh`: Automated deployment helper script for the private gallery Worker.
- `rollback-pre-phase2/` & `ROLLBACK-PRE-PHASE2.md`: One-step rollback snapshot of the 4 modified files.

## Modified
- `dist/gallery/gallery-store.js`: Added `serviceMode` (`device`, `same-origin`, `worker-url`) and `apiBase` resolution so the portal works out of the box in Device Mode and connects cleanly to either same-origin `/api/*` or a dedicated `workers.dev` endpoint with proper credentials handling.
- `dist/index.html`: Integrated the Phase 2 Private Client Gallery Portal launcher UI (Device Mode ready + Cloud Worker ready), keeping `meta[name="gallery-service" content="device"]` as the safe default until Worker secrets are deployed.
- `cloudflare-worker/src/index.js` & `cloudflare-worker/wrangler.toml`: Hardened cross-origin `ALLOWED_ORIGINS` / cookie support and deployment configuration for staging & production.

## Preserved Unchanged
- Phase 1A (Booking CRM & WhatsApp Handoff), Phase 1B (Date Availability Calendar & Quote Estimator), Phase 1C (Local SEO, JSON-LD, Interactive FAQ, `robots.txt`, `sitemap.xml`).
- Ambient Falling Feathers, Instrument Serif editorial headings, 3-Zone Morphing Editorial Navbar & Slide-Over Enquiry Drawer, Style B 10-chapter hero, Royal Flow V2 5 themes, 7 dynamic SVG wave transitions, core pricing, Admin Dashboard, and disabled background music.
