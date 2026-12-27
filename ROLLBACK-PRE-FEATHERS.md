# Rollback Instructions — Remove Falling Feathers

1. Restore `rollback-pre-feathers/dist/index.html` to `dist/index.html`.
2. Optionally delete `dist/feathers.css`, `dist/feathers.js`, and `dist/feathers/`.
3. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
