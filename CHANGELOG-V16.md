# Royal Wedding Studio — Version 16 Changelog

## Summary
Permanently integrated the approved **Style B — "The World Through Our Lens"** interactive miniature celebration hero into Royal Wedding Studio while preserving Royal Flow V2 (all 5 themes), all 7 dynamic SVG wave transitions, navigation, gallery, 3D album, wedding films, packages, photo selection, freelance reels, booking form, About page, Admin Dashboard, and Client Gallery Portal.

## Added
- `dist/style-b-hero/style-b-hero.css`: Responsive 1672x941 uniform stage layout, Royal Flow V2 CSS variable bindings, feathered master-plate ivory edge blend, desktop sticky scroll track (`480vh`), non-trapping mobile layout (`< 900px`), and `prefers-reduced-motion` static fallback.
- `dist/style-b-hero/style-b-hero.js`: Deterministic normalized timeline (`p = 0..1`, anchors `i / 9`) across 10 chapters in exact order (Engagement, Wedding, Birthday, Music, Dance & Sangeet, Vehicle Delivery, Property Buying, Haldi, Mehendi, Pre-Wedding), synced with vertical scroll, arrow buttons, 10-chapter progress track, horizontal touch swipe, keyboard controls, and English/Hindi/Hinglish copy.
- `dist/style-b-hero/assets/*.webp`: Derived alpha-cleaned, subject-cropped WebP assets (`00-master-plate.webp` + `01-engagement.webp` through `10-pre-wedding.webp`).
- `assets/style-b-originals/`: Untouched original Style B PNG master plate, 10 RGBA cutouts, approved reference, and `asset-manifest.json`.
- `rollback-v15/`: Backup of the 4 V15 files modified during V16 integration.

## Modified
- `dist/index.html`: Mounted `<section id="hero" class="style-b-hero">` and linked `style-b-hero/style-b-hero.css` and `style-b-hero/style-b-hero.js`.
- `dist/palettes.js`: Added null-safe guard for `#wedding-hero` iframe sync.
- `dist/languages.js`: Added null-safe guard for `#wedding-hero` and dispatched `style-b:language` event for live multilingual hero updates.
- `dist/wedding.js`: Added null-safe guard on the `window` message listener for `#wedding-hero`.

## Preserved Unchanged
- `dist/wedding-hero/` (V15 Three.js hero kept intact for rollback).
- All 5 Royal Flow V2 themes, all 7 wave transitions, pricing, Admin CMS, Client Gallery Portal, Firebase/Cloudflare configs, and disabled background music state.

## Animation Scope (Phase 1)
This release implements Phase 1 still-composite storytelling (crossfades, soft floor shadows, localized lens shimmer disabled under reduced motion). Multi-frame physical character motion is reserved for Phase 2 once dedicated pose frames are supplied.
