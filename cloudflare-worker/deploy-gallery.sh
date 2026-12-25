#!/usr/bin/env bash
set -euo pipefail

echo "=== Royal Wedding Studio — Private Client Gallery Worker Deployment ==="
echo "Firebase Project: wedding-studio-portal"
echo ""

if ! command -v wrangler >/dev/null 2>&1; then
  echo "Error: Cloudflare Wrangler CLI is not installed. Run: npm install -g wrangler"
  exit 1
fi

echo "1) Checking Cloudflare authentication..."
wrangler whoami

echo "2) Creating private R2 bucket (safe to skip if it already exists)..."
wrangler r2 bucket create royal-wedding-studio-private-previews || true

echo "3) Setting SESSION_HMAC_SECRET (auto-generated 64-byte random hex if none pasted)..."
if command -v openssl >/dev/null 2>&1; then
  GENERATED_SECRET="$(openssl rand -hex 64)"
  printf '%s' "$GENERATED_SECRET" | wrangler secret put SESSION_HMAC_SECRET
  echo "SESSION_HMAC_SECRET configured."
else
  wrangler secret put SESSION_HMAC_SECRET
fi

echo "4) Setting FIREBASE_SERVICE_ACCOUNT (paste your Firebase service account JSON)..."
wrangler secret put FIREBASE_SERVICE_ACCOUNT

echo "5) Deploying Cloudflare Worker..."
wrangler deploy

echo ""
echo "Deployment complete!"
echo "Next step: Copy your deployed https://royal-wedding-studio-gallery-api.<subdomain>.workers.dev URL,"
echo "test GET <WORKER_URL>/api/health, and update <meta name="gallery-service" content="<WORKER_URL>" /> in dist/index.html."
