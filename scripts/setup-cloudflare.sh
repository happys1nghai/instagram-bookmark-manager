#!/bin/bash
# Setup Cloudflare D1 Database and Workers

set -e

echo "🚀 Setting up Instagram Bookmark Manager on Cloudflare"
echo ""

# Navigate to worker directory
cd "$(dirname "$0")/../worker"

# Check if wrangler is authenticated
echo "Checking Wrangler authentication..."
if ! npx wrangler whoami &>/dev/null; then
  echo "⚠️  Wrangler not authenticated!"
  echo ""
  echo "Please run: npx wrangler login"
  echo "This will open a browser to authenticate with Cloudflare."
  echo ""
  read -p "Press Enter to continue with login..."
  npx wrangler login
fi

echo "✅ Authenticated!"
echo ""

# Install dependencies
echo "📦 Installing Worker dependencies..."
npm install

# Create D1 database
echo "🗄️ Creating D1 database..."
DB_OUTPUT=$(npx wrangler d1 create instagram-bookmarks 2>&1)
echo "$DB_OUTPUT"

# Extract database ID from output
DB_ID=$(echo "$DB_OUTPUT" | grep -oP 'database_id = "\K[^"]+' || echo "")

if [ -z "$DB_ID" ]; then
  echo "⚠️ Could not extract database ID. Checking for existing database..."
  DB_ID=$(npx wrangler d1 list | grep instagram-bookmarks | awk '{print $1}')
fi

if [ -z "$DB_ID" ]; then
  echo "❌ Failed to create or find database"
  exit 1
fi

echo "Database ID: $DB_ID"

# Update wrangler.toml with database ID
echo "📝 Updating wrangler.toml with database ID..."
sed -i "s/database_id = \"\"/database_id = \"$DB_ID\"/" wrangler.toml

# Initialize database schema
echo "📊 Initializing database schema..."
npx wrangler d1 execute instagram-bookmarks --file=../db/schema.sql

echo "✅ D1 database created and initialized!"

# Deploy Worker
echo "🚀 Deploying Worker..."
npx wrangler deploy

echo "✅ Worker deployed!"
echo ""
echo "📌 Next steps:"
echo "1. Update extension/content.js with Worker URL"
echo "2. Update dashboard/app/page.tsx with Worker URL"
echo "3. Deploy dashboard to Cloudflare Pages"
