# Royal Wedding Studio preview

This review copy includes the existing public website, administration, and the gallery module. Serve the existing dist folder over HTTP. No frontend dependency installation is needed.

    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://localhost:8080. The menu’s Admin CMS button uses the existing Firebase admin sign-in. The Firebase Authentication authorized domains must include localhost to use the Google sign-in flow there. The account must already have its UID document in the existing admins collection. The booking, media and hero editors still use their original data paths.

**Try a gallery on one device**

1. Open Admin CMS → Client Galleries → Create Gallery. Select a folder of JPEG, PNG, or WebP photos with event subfolders, choose the selection limit and publish. The form generates a central watermark in each preview and thumbnail.
2. In All Galleries, copy the five-minute code. Open the homepage in another tab of the same browser profile. Use Menu → Sign in → Client Gallery Access (5-Min Code). A private browsing window has separate device storage.
3. Select photos, open a photo and choose 2x Zoom, then review and confirm Final Submit. Reopen Finalized in the admin sidebar to see the selected originals.
4. Open Finalized Selections. Download Auto Move for your OS and save it directly inside the original folder you uploaded. When you uploaded individual photos, put the script beside the files. Back up your originals first. Double-click the Windows .bat or open Terminal on Mac, type bash followed by a space, drag the .command file into Terminal and press Return. The script moves only verified matches into Client_Selected_Photos and keeps event subfolders. The separate Copy verified originals button leaves the source files in place.
5. Delete a gallery through All Galleries → Delete and confirm. Clearing browser site data also clears device-only galleries. The local manifest export lists mappings and selections and contains no preview images.

**Storage and code behavior**

The preview ships with gallery-service set to device. These galleries and codes are specific to the originating browser profile. Use this option on a trusted studio device. Remote WhatsApp sharing becomes available on a cloud gallery. The default message is the code alone. The code expires after five minutes and can be redeemed once. Opening the gallery workspace renews expired codes and automatically rotates visible codes while open. Redeeming a code grants a separate gallery session bounded by gallery expiry. Manually rotating with “Kick Sessions” revokes existing sessions.

**Connect a staging domain after approval**

1. Use a dedicated staging Firebase project or approved existing project and an admin account with a matching admins/{uid} membership. Keep the frontend Firebase configuration and the Worker FIREBASE_PROJECT_ID aligned. If you change the frontend Firebase config, use the existing npm build.
2. Review the merged firestore.rules before applying them to that specific project. The included rules retain the existing admins, videoEmbeds, social links and legacy video protections. Gallery secrets are backend-only. Existing live rules may differ from this source checkout. Compare before deployment.
3. In Cloudflare provision one empty, private Standard R2 bucket for this integration. Disable public access and r2.dev. The application budget assumes this module is the bucket’s only writer. The existing YouTube and Instagram embeds consume no R2 space.
4. In cloudflare-worker/wrangler.toml set GALLERY_R2’s bucket name, FIREBASE_PROJECT_ID and ALLOWED_ORIGINS (the exact HTTPS website origin). Keep the supplied SQLite Durable Object binding and migration. It serializes storage reservations, single-use codes and concurrent selections. The Worker stores gallery state and the finalized selection in Firestore, photo mappings and reservations in the coordinator, and protected images in R2.
5. From cloudflare-worker, set SESSION_HMAC_SECRET using wrangler secret put with a cryptographically random 64-byte key, and FIREBASE_SERVICE_ACCOUNT using wrangler secret put with a project-scoped service account JSON allowed to read/write the required Firestore documents. Keep both outside dist, the browser, and source control.
6. Deploy the Worker only when ready for the staging integration. Route /api/admin/galleries*, /api/gallery/* and /api/client-access/verify on the very same HTTPS hostname as the frontend to the Worker. This supports same-origin HttpOnly cookies and keeps the existing website, embeds, and booking routes on their existing host. Set the gallery-service meta tag in dist/index.html to same-origin for that configured deployment.
7. Start with an empty bucket and the default 9,000,000,000-byte application budget (DEFAULT_STORAGE_BUDGET_BYTES). Incoming preview/thumbnail pairs reserve space, including partial writes. Below 500 MiB of remaining budget the next upload checks for expired non-finalized galleries to remove. Finalized galleries remain available to the studio until explicitly deleted. A cancelled/interrupted staging gallery can be deleted from All Galleries. The local fallback setting allows device-only galleries when the cloud budget is exhausted. Re-upload the original folder to create a shareable cloud gallery later.
8. Verify cross-device unlock and display of previews on the real staging domain, including expiry, revocation, deletion, and concurrent selection. Test a Windows export on Windows before client use. R2, Workers, Durable Objects and Firestore each have their own account usage allowances. The application budget limits managed preview bytes, not the bill.

The browser preview, code-entry screen, existing video/session tests, isolated Worker state transitions and shell export were checked. The Firestore rules test requires running Auth and Firestore emulators. No production account, rules, Worker or bucket was provisioned as part of this preview.
