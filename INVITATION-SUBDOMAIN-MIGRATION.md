# Royal Wedding Studio — Invitation Studio Subdomain Migration Guide

The Invitation Studio (`dist/invitation/`) is 100% modular and portable with zero hardcoded Firebase `web.app` URLs.

## Moving to a Dedicated Subdomain (e.g., `https://invite.clientdomain.com/`)
1. **Deploy the `invitation/` folder** (or `invitation-studio-portable.zip`) as the root `public/` directory of your new subdomain hosting project.
2. **Update 1 line on the Main Website** (`dist/invitation-link-config.js`):
   ```js
   window.RWS_INVITE_ENTRY = { url: 'https://invite.clientdomain.com/' };
   ```
3. **Update 2 lines inside the Invitation Studio** (`invitation/assets/config/invitation-config.js`):
   ```js
   invitationUrl: 'https://invite.clientdomain.com/',
   mainSiteUrl: 'https://yourmaindomain.com/',
   ```
4. **Optional:** Set your official `whatsappNumber` (digits with country code, e.g. `9198XXXXXXXX`) and `instagramHandle` in `invitation-config.js`.

## Browser-Local Data Notice (Cross-Origin)
- Saved invitation drafts (`My invites`), favorite templates (`Saved`), and local studio preview settings are stored in `localStorage` per browser origin.
- When moving from `https://mywebsite.web.app/invitation/` to `https://invite.clientdomain.com/`, existing visitors' browser-local drafts and favorites will not transfer automatically across origins.
- Personal couple photos are processed 100% locally in the browser and never uploaded to external servers.
- Shared admin/CMS updates remain strictly gated by your existing authenticated Firebase backend (`firestore.rules` untouched).
