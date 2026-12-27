# Rollback Instructions — Phase 1A to Pre-Phase-1A Baseline

To revert the Phase 1A Booking CRM, WhatsApp Handoff, and Firestore Rules updates:

1. Restore the 2 backed-up files from `rollback-pre-phase1a/`:
   - `rollback-pre-phase1a/dist/index.html` -> `dist/index.html`
   - `rollback-pre-phase1a/firestore.rules` -> `firestore.rules`
2. Optionally remove `dist/booking-crm.js`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
