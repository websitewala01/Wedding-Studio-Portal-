# Rollback Instructions — Remove Site Content CMS

1. Copy the 3 backed-up files from `rollback-pre-sitecms/` back to their original locations:
   - `rollback-pre-sitecms/dist/index.html` -> `dist/index.html`
   - `rollback-pre-sitecms/dist/admin/dashboard.html` -> `dist/admin/dashboard.html`
   - `rollback-pre-sitecms/firestore.rules` -> `firestore.rules`
2. Optionally remove `dist/site-cms-runtime.js` and `dist/admin/site-cms.html`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
