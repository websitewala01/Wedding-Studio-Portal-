# Royal Wedding Studio V2 — Hero Polish & Dissolve Fade-In Changelog

## Summary
- Removed the `#sb-eyebrow` ("The World Through Our Lens") label above the hero headline.
- Removed the decorative `alt` text ("Sandstone celebration courtyard with Royal Wedding Studio camera operator on the right") from `.sb-master-plate` (`alt="" aria-hidden="true"`).
- Upgraded all per-frame dynamic hero headlines, chapter titles, and captions to use a smooth **Dissolve Fade-In** (`sb-dissolve-fade-in`, 0.58s soft-blur opacity dissolve, disabled under `prefers-reduced-motion`).
- Fixed duplicate `scrollDownBtn` click listener binding inside `updateMeta()`.
- Preserved all existing V2 features: Royal Studio navbar brand, 3-zone morphing navbar, Enquiry Drawer, Instrument Serif typography, ambient falling feathers, clean 9:16 Reel player, Phase 1A Booking CRM, Phase 1B Calendar & Quote Estimator, Site Content CMS, 7 SVG waves, and 5 Royal Flow V2 themes.
