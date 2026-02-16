#!/bin/bash
# Master deployment script - Deploy everything

set -e

echo "🚀 Instagram Bookmark Manager - Full Deployment"
echo "================================================"
echo ""

# 1. Setup Cloudflare Worker + D1
echo "Step 1/2: Setting up Cloudflare Worker + D1..."
bash "$(dirname "$0")/setup-cloudflare.sh"
echo ""

# 2. Deploy Dashboard
echo "Step 2/2: Deploying Dashboard..."
bash "$(dirname "$0")/deploy-dashboard.sh"
echo ""

echo "✅ Full deployment complete!"
echo ""
echo "📌 Next steps:"
echo "1. Load Chrome extension from ./extension folder"
echo "2. Update extension API URL if needed"
echo "3. Go to instagram.com/saved and scrape bookmarks"
echo "4. Open dashboard at https://instagram-bookmarks.pages.dev"
