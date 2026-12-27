# Royal Wedding Studio V2 — Page Load & Menu Bar Fix

## Fixed
1. **Removed Startup Preloader Overlay**: Removed `preloader.css` and `preloader.js` from `dist/index.html` (backed up in `rollback-pre-load-menu-fix/dist/`) so the site opens immediately into the Style B Hero with zero splash/preloader overlay.
2. **Fixed Menu Bar / Navbar CSS Collisions**:
   - Removed legacy V15 `#main-pill-nav > div:nth-child(2) { display: none !important; }` rules in `dist/studio-navigation.css`.
   - Overrode legacy `wedding.css` rules (`#nav-brand-link > span:first-child { display: none }`, `body.on-paper #nav-brand-link { position: absolute; left: 50% }`, `body.on-paper #main-pill-nav`, and uppercase `10.5px` link overrides) so **Royal Studio** wordmark, center morphing pill, links, and right circular buttons render cleanly on initial load and scroll.
   - Enforced explicit `#mobile-drawer:not([open])` / `#mobile-drawer[open]` display states so the fullscreen editorial menu opens cleanly on click with zero load flash.
