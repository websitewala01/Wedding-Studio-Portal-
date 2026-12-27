# Rollback Instructions — Phase 3 to Phase 2

Reverting from Phase 3 back to Phase 2 takes one step:

1. Copy the backed-up pre-Phase-3 file back into `dist/`:
   - `rollback-pre-phase3/dist/index.html` -> `dist/index.html`
2. Optionally remove `dist/phase3-microsite.css` and `dist/phase3-microsite.js`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
