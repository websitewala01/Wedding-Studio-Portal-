# Royal Wedding Studio V2 — Phase 4 Changelog (Lean Studio Business OS)

## Summary
Permanently integrated **Phase 4 — Lean Studio Business OS** into **Royal Wedding Studio V2** as a dedicated Royal Flow V2 workspace (`dist/admin/studio-ops.html`) accessible directly from the Admin Dashboard sidebar (`dist/admin/dashboard.html`).

## Added
- `dist/admin/studio-ops.html`: Self-contained Lean Studio Business OS synced with `royal-flow.palette.v2` and `Instrument Serif` typography:
  - **Payment Milestones & Print/PDF Invoice Export**: Track booking advance, pre-event, and delivery milestones with instant printable/PDF editorial invoices.
  - **Crew Assignment Schedule**: Assign lead photographers, cinematographers, drone pilots, and editors across wedding events.
  - **Project Workflow Checklists**: Track culling, color grading, album layout, film delivery, and client gallery handover per wedding.
  - **Partner Referral Codes**: Manage planner/makeup-artist/family referral codes with live code validation and usage counters.
- `rollback-pre-phase4/dist/admin/dashboard.html` + `ROLLBACK-PRE-PHASE4.md`: One-step rollback backup.

## Modified
- `dist/admin/dashboard.html`: Added a **Studio Business OS** quick-launch link under Workspace in the Admin sidebar.

## Preserved Unchanged
- All public site files (`dist/index.html`, Style B hero, 3-zone morphing navbar, Enquiry Drawer, Instrument Serif, Feathers, Phase 1A/1B/1C, Phase 2 Client Gallery & Cloudflare Worker, Phase 3 Couple Microsite, Royal Flow V2 5 themes, 7 scroll-driven SVG wave transitions, core pricing, `gallery-service="device"`, and disabled background music).
