# Rollback Instructions — Phase 1C to Phase 1B

Reverting from Phase 1C back to Phase 1B takes one step:

1. Copy the 2 backed-up Phase 1B files from `rollback-pre-phase1c/dist/` back into `dist/`:
   - `rollback-pre-phase1c/dist/index.html` -> `dist/index.html`
   - `rollback-pre-phase1c/dist/studio-copy.js` -> `dist/studio-copy.js`
2. Optionally remove `dist/phase1c-seo-faq.css`, `dist/phase1c-seo-faq.js`, `dist/robots.txt`, and `dist/sitemap.xml`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
