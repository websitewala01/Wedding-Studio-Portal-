# Rollback Instructions — Phase 2 to Phase 1C

Reverting from Phase 2 back to Phase 1C takes one step:

1. Copy the 4 backed-up pre-Phase-2 files from `rollback-pre-phase2/` back into place:
   - `rollback-pre-phase2/dist/index.html` -> `dist/index.html`
   - `rollback-pre-phase2/dist/gallery/gallery-store.js` -> `dist/gallery/gallery-store.js`
   - `rollback-pre-phase2/cloudflare-worker/src/index.js` -> `cloudflare-worker/src/index.js`
   - `rollback-pre-phase2/cloudflare-worker/wrangler.toml` -> `cloudflare-worker/wrangler.toml`
2. Optionally remove `GALLERY-DEPLOY-GUIDE.md` and `cloudflare-worker/deploy-gallery.sh`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
