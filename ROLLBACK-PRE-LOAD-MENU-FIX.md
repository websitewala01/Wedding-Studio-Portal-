# Rollback Instructions — Load & Menu Fix

To restore the pre-fix state (including the preloader):
1. Copy `rollback-pre-load-menu-fix/dist/index.html`, `studio-navigation.css`, `preloader.css`, and `preloader.js` back into `dist/`.
2. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
