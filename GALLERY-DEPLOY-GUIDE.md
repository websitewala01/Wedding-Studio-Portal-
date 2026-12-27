# Private Client Gallery — Firebase Hosting + Cloudflare R2 Deployment Guide

Your website is currently kept in **on-device mode** (`<meta name="gallery-service" content="device" />` in `dist/index.html`) so local previews and Gemini Canvas continue working immediately without a live backend.

When you are ready to launch the live cloud **Private Client Gallery** on your **Firebase Hosting** deployment (`https://wedding-studio-portal.web.app`) — even **without a custom domain** — follow these 4 steps:

## Step 1: Deploy the Cloudflare Worker & Private R2 Bucket
1. Install Wrangler if needed: `npm install -g wrangler`
2. Sign in to Cloudflare: `wrangler login`
3. Run the deployment script inside `cloudflare-worker/`:
   ```bash
   cd cloudflare-worker
   ./deploy-gallery.sh
   ```
   This creates the private R2 bucket `royal-wedding-studio-private-previews`, configures `SESSION_HMAC_SECRET` and `FIREBASE_SERVICE_ACCOUNT`, and deploys `royal-wedding-studio-gallery-api`.

## Step 2: Verify Worker Health
Open your deployed Worker URL in a browser:
```
https://royal-wedding-studio-gallery-api.<your-subdomain>.workers.dev/api/health
```
Confirm it returns `"ok": true`, `"r2Bound": true`, and `"secretsConfigured": true`.

## Step 3: Switch `dist/index.html` to Your Live Worker URL
In `dist/index.html`, change line 5 from:
```html
<meta name="gallery-service" content="device" />
```
to your deployed Worker URL:
```html
<meta name="gallery-service" content="https://royal-wedding-studio-gallery-api.<your-subdomain>.workers.dev" />
```
Then deploy `dist/` to Firebase Hosting (`firebase deploy`).

## Step 4: Adding a Custom Domain Later (Zero Code Rewrite)
Whenever you connect a custom domain (e.g., `https://royalweddingstudio.in`):
1. Append your domain to `ALLOWED_ORIGINS` in `cloudflare-worker/wrangler.toml` and run `wrangler deploy`.
2. If you route `/api/*` on your custom domain via Cloudflare Workers Routes, you may switch `<meta name="gallery-service" content="same-origin" />`.
