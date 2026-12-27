# Rollback Instructions — Phase 5 to Phase 4

Reverting from Phase 5 back to Phase 4 takes one step:

1. Copy the 2 backed-up pre-Phase-5 files back into place:
   - `rollback-pre-phase5/firebase-init.source.js` -> `firebase-init.source.js`
   - `rollback-pre-phase5/dist/admin/dashboard.html` -> `dist/admin/dashboard.html`
2. Optionally remove `dist/admin/launch-readiness.html`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
