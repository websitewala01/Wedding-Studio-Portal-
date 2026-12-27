# Rollback Instructions — V17 to V16

Reverting from V17 (3-Zone Morphing Navbar + Slide-Over Enquiry Drawer) back to the V16 navbar takes one step:

1. Copy the 3 backed-up V16 files from `rollback-v16/dist/` back into `dist/`:
   - `rollback-v16/dist/index.html` -> `dist/index.html`
   - `rollback-v16/dist/studio-navigation.css` -> `dist/studio-navigation.css`
   - `rollback-v16/dist/studio-copy.js` -> `dist/studio-copy.js`
2. Serve `dist/` over HTTP (`python3 preview.py` or `python3 -m http.server 8000 --directory dist`).
