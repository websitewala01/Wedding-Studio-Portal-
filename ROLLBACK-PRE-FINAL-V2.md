# Rollback Instructions — Final V2 to Pre-Final V2

1. Copy the 3 backed-up files from `rollback-pre-final-v2/dist/` back into `dist/`:
   - `rollback-pre-final-v2/dist/index.html` -> `dist/index.html`
   - `rollback-pre-final-v2/dist/studio-navigation.css` -> `dist/studio-navigation.css`
   - `rollback-pre-final-v2/dist/site-cms-runtime.js` -> `dist/site-cms-runtime.js`
2. Optionally remove `dist/menu-editorial.*`, `dist/preloader.*`, and `dist/video/clean-reel-player.*`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
