#!/bin/bash
# Deploy Next.js Dashboard to Cloudflare Pages

set -e

echo "🚀 Deploying Dashboard to Cloudflare Pages"

# Navigate to dashboard directory
cd "$(dirname "$0")/../dashboard"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build for production
echo "🔨 Building Next.js app..."
npm run build

# Deploy to Cloudflare Pages
echo "☁️ Deploying to Cloudflare Pages..."
npx wrangler pages deploy out --project-name=instagram-bookmarks

echo "✅ Dashboard deployed!"
echo ""
echo "📌 Your dashboard is available at:"
echo "   https://instagram-bookmarks.pages.dev"
