# Royal Wedding Studio

The temporary private gallery integration and local preview instructions are in [GALLERY-PREVIEW.md](GALLERY-PREVIEW.md).

Open the website menu, choose **Admin CMS**, and sign in with the existing studio account. The dashboard opens after Firebase Authentication and a successful Firestore read of the account's own `admins/{uid}` membership document. A previously authenticated account can choose **Continue**.

## Build and preview

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

The archive already includes the built site in `dist/`. Serve that directory over HTTP using the existing site's host configuration. Google sign-in requires an authorized Firebase Authentication domain.

## What's included

| File | Change |
| --- | --- |
| `dist/index.html` | Replaces the old admin modal with the workspace entry point. The public booking form still records submissions for the current page session. |
| `studio-access.source.js`, `dist/studio-firebase.js` | Preserve Firebase sign-in and the membership check. Load the workspace after authorization and close it when the authenticated user changes. The compiled bundle is included. |
| `dist/admin/dashboard.html`, `dashboard.css`, `dashboard.js` | Add the reference-inspired layout, collapsible navigation and mobile drawer, greeting, calendar, search, notifications, account panel, and studio settings. |
| `dist/admin/hero-editor.js`, `hero-photos.js` | Move the existing hero editor into its own module. Preserve multilingual drafts, image validation and resizing, restoring original photos, and local preview storage. |
| `dist/admin/dashboard-chart.js` | Add inquiry activity based on actual booking submissions for this page session. Includes 7-, 30-, and 90-day ranges and keyboard/touch summaries. |
| `dist/admin/atelier-ambient.webp`, `dist/wedding.css` | Reuse the site's photography for the workspace background and remove obsolete admin styling from the public stylesheet. |
| `firestore.rules`, `firebase.json` | Supply a Firestore membership policy and local emulator configuration. |
| `package.json` | Adds a build command using the existing esbuild dependency. No new project dependencies. |

## Data and permissions

- Accounts continue to use the supplied Firebase project. The included Firestore rules allow authenticated users to read their own membership document and deny client-side listing and membership writes. A trusted Firebase administrator manages membership documents.
- Compare the supplied rules with the deployed rules before publishing. Merge the membership policy into the existing ruleset if the Firebase project has other applications or collections. Review overlapping rules that could grant broader access to `admins/{uid}`. [Firebase Security Rules documentation](https://firebase.google.com/docs/firestore/security/rules-conditions)
- Studio name and location apply to the page session. Hero copy and replacement images are saved in this browser using the existing preview storage. The archive supplied no shared CMS, bookings database, revenue, or orders integration. Registered users and visitor totals have explicit unavailable states because the site has no authorized reporting feed for either measure.
- Source changes and rules are included for delivery. The live site and production Firebase configuration were outside this release.

## Verification

- `npm ci`, the esbuild bundle, JavaScript syntax checks, and ZIP integrity checks passed.
- Firebase Authentication and Firestore emulators passed email/password sign-in, remembered-session recovery, admin entry, sign-out, customer denial, and access revocation before saving. Direct Firestore requests verified membership read restrictions and blocked client listing, creation, updates, and deletion.
- Chromium integration checks with Firebase service responses controlled locally covered every dashboard module, multilingual hero editing, valid and invalid uploads, photo restoration, studio settings, booking display, calendar, interactive chart ranges, search, profile, notifications, and reduced motion. Each module was checked at viewport widths from 320 to 1440 pixels without horizontal overflow or unexpected browser errors.
- Public-site smoke checks covered client continuation, the booking form, album photo selection, package selection, the About page, and language switching.
- The Google popup attempt could not be completed in this environment because its external Google script could not be loaded. Production sign-in and the deployed Firestore rules require verification on the actual hosting domain. Physical iPad, Android, and 2 GB RAM devices were unavailable.

## Videos and Reels

Open **Video Management** for YouTube films or **Wedding Reels** for public, embeddable Instagram Reels. Paste the link and click **Publish**. Films default to Wedding Films, and reels default to Wedding Reels. The title, description, and website placements are optional. A direct admin sign-in link is available at `/?admin=videos` or `/?admin=reels`.

Both sections use Firebase Auth and the `videoEmbeds` collection. Merge the `videoEmbeds` rules and the related helper functions from `firestore.rules` into the existing Firebase project's rules. Keep existing site rules and the protections for historical video metadata. Only admins can write, and the public catalogue queries published entries only. Verify one link from each platform after deploying the rules. The platform must allow playback in an embed.

Studio sign-ins last for 24 hours from the last authentication on that browser. The video rules enforce the same window for privileged publishing and draft access.

Published Instagram Reels always appear in Wedding Reels. Selecting a reel opens the embedded player in a website dialog. The Instagram account must be public and its reel must permit embedding.


### Footer social links

Merge the `socialLink` helper and the exact `/siteSettings/socialLinks` match from `firestore.rules` into the deployed Firebase rules. Retain other application rules. The document is publicly readable and holds public URLs only. Keep client writes to this document admin-only, including in overlapping matches for `/siteSettings/{docId}`. The included match requires a current admin session and validates the URL fields.

After publishing the Firebase rules, open **Admin CMS → Studio settings → Footer social links** and publish your HTTPS profile, channel, or contact links. A blank field hides its platform. Website deployment and Firebase rules deployment are separate.

### Fullscreen navigation

The public site serves static files from `dist/`. Its menu is a React/TypeScript mount in `studio-navigation.tsx`. It reuses the page’s native modal dialog, existing destinations and settings controls. No React context provider is required.

Run `npm ci` and `npm run build:nav` from the repository root. This type-checks the component and demo, bundles React and GSAP with esbuild, and compiles Tailwind v4 into `dist/nav/`. To preview locally, run `python -m http.server 8080 --directory dist` and open the homepage.

Reusable components belong in `components/ui/`. The `@/components/ui` alias in `components.json` keeps shadcn CLI output and TypeScript imports pointed at that same directory. The source stylesheet is `styles/navigation.css`. The checked-in shadcn configuration can be used with `npx shadcn@latest add <component>`. In a fresh React/TypeScript project, install Tailwind v4 and configure its stylesheet, run `npx shadcn@latest init`, and select the matching stylesheet and UI alias.
