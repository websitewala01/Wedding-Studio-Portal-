# Rollback Instructions — Phase 4 to Phase 3

Reverting from Phase 4 back to Phase 3 takes one step:

1. Copy the backed-up pre-Phase-4 file back into `dist/admin/`:
   - `rollback-pre-phase4/dist/admin/dashboard.html` -> `dist/admin/dashboard.html`
2. Optionally remove `dist/admin/studio-ops.html`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
