# Rollback Instructions — V16 to V15

Because `dist/wedding-hero/` was kept intact, reverting to the previous V15 Three.js hero takes one step:

1. Copy the 4 backed-up V15 files from `rollback-v15/dist/` back into `dist/`:
   - `rollback-v15/dist/index.html` -> `dist/index.html`
   - `rollback-v15/dist/palettes.js` -> `dist/palettes.js`
   - `rollback-v15/dist/languages.js` -> `dist/languages.js`
   - `rollback-v15/dist/wedding.js` -> `dist/wedding.js`
2. Optionally remove `dist/style-b-hero/`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
