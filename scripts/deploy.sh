#!/usr/bin/env bash
set -euo pipefail

# ============================================
# DataSnap — One-shot Cloudflare deploy script
# ============================================
#
# Usage:
#   export CLOUDFLARE_API_TOKEN="cfk_..."
#   export CLOUDFLARE_ACCOUNT_ID="97a1ae..."
#   bash scripts/deploy.sh
#

echo "🚀 DataSnap — Cloudflare Deploy"
echo "================================"

# Check prerequisites
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "❌ CLOUDFLARE_API_TOKEN is not set"
  exit 1
fi
if [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  echo "❌ CLOUDFLARE_ACCOUNT_ID is not set"
  exit 1
fi

echo "✅ Credentials found"

# Step 1: Create KV namespace
echo ""
echo "📦 Creating KV namespace..."
KV_OUTPUT=$(npx wrangler kv namespace create JOBS_KV 2>&1) || true
echo "$KV_OUTPUT"

# Extract KV ID from output (format: id = "xxx")
KV_ID=$(echo "$KV_OUTPUT" | grep -oP 'id = "\K[^"]+' || true)

if [ -z "$KV_ID" ]; then
  # Might already exist — try to list and find it
  echo "⚠️  Could not parse KV ID from create output. Checking existing namespaces..."
  KV_LIST=$(npx wrangler kv namespace list 2>&1)
  KV_ID=$(echo "$KV_LIST" | grep -B2 'JOBS_KV' | grep -oP '"id":\s*"\K[^"]+' | head -1 || true)
fi

if [ -z "$KV_ID" ]; then
  echo "❌ Failed to get KV namespace ID. Create it manually:"
  echo "   npx wrangler kv namespace create JOBS_KV"
  exit 1
fi
echo "✅ KV namespace ID: $KV_ID"

# Step 2: Create D1 database
echo ""
echo "🗄️  Creating D1 database..."
D1_OUTPUT=$(npx wrangler d1 create datasnap-db 2>&1) || true
echo "$D1_OUTPUT"

# Extract D1 ID
D1_ID=$(echo "$D1_OUTPUT" | grep -oP 'database_id = "\K[^"]+' || true)

if [ -z "$D1_ID" ]; then
  echo "⚠️  Could not parse D1 ID. Checking existing databases..."
  D1_LIST=$(npx wrangler d1 list 2>&1)
  D1_ID=$(echo "$D1_LIST" | grep -A1 'datasnap-db' | grep -oP '"uuid":\s*"\K[^"]+' | head -1 || true)
fi

if [ -z "$D1_ID" ]; then
  echo "❌ Failed to get D1 database ID. Create it manually:"
  echo "   npx wrangler d1 create datasnap-db"
  exit 1
fi
echo "✅ D1 database ID: $D1_ID"

# Step 3: Update wrangler.toml with real IDs
echo ""
echo "📝 Updating wrangler.toml..."
sed -i "s/placeholder_jobs_kv_id/$KV_ID/" wrangler.toml
sed -i "s/placeholder_d1_id/$D1_ID/" wrangler.toml
echo "✅ wrangler.toml updated"

# Step 4: Run D1 migrations
echo ""
echo "🔄 Running D1 migrations..."
npx wrangler d1 migrations apply datasnap-db --remote
echo "✅ Migrations applied"

# Step 5: Build
echo ""
echo "🔨 Building for Cloudflare..."
npx opennextjs-cloudflare build
echo "✅ Build complete"

# Step 6: Deploy
echo ""
echo "🚀 Deploying to Cloudflare Pages..."
npx wrangler pages deploy .worker-next --project-name datasnap
echo ""
echo "✅ Deployed!"
echo ""
echo "⚠️  Don't forget to set your ANTHROPIC_API_KEY secret:"
echo "   npx wrangler pages secret put ANTHROPIC_API_KEY --project-name datasnap"
echo ""
echo "🌐 Your app should be live at: https://datasnap.pages.dev"
