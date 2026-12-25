# Rollback Instructions — Phase 1B to Phase 1A

Reverting from Phase 1B back to Phase 1A takes one step:

1. Copy the backed-up pre-Phase-1B file back into `dist/`:
   - `rollback-pre-phase1b/dist/index.html` -> `dist/index.html`
2. Optionally remove `dist/phase1b-booking.css` and `dist/phase1b-booking.js`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
