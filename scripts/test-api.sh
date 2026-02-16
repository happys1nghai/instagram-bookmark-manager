#!/bin/bash
# Test API endpoints (run after Worker deployment)

if [ -z "$1" ]; then
  echo "Usage: ./test-api.sh <WORKER_URL>"
  echo "Example: ./test-api.sh https://instagram-bookmarks-api.harpreet.workers.dev"
  exit 1
fi

API_URL="$1/api/bookmarks"

echo "🧪 Testing Instagram Bookmarks API"
echo "API URL: $API_URL"
echo ""

# Test 1: List bookmarks (should be empty initially)
echo "Test 1: GET /api/bookmarks (list all)"
curl -s "$API_URL" | jq '.'
echo ""

# Test 2: Create a bookmark
echo "Test 2: POST /api/bookmarks (create)"
curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "ig_post_id": "test123",
    "ig_post_url": "https://www.instagram.com/p/test123/",
    "post_type": "post",
    "caption": "Test post",
    "author_username": "testuser",
    "tags": "motivation,funny"
  }' | jq '.'
echo ""

# Test 3: List bookmarks again (should have 1)
echo "Test 3: GET /api/bookmarks (should show 1 bookmark)"
curl -s "$API_URL" | jq '.bookmarks | length'
echo ""

# Test 4: Filter by tag
echo "Test 4: GET /api/bookmarks?tag=motivation"
curl -s "$API_URL?tag=motivation" | jq '.bookmarks | length'
echo ""

# Test 5: Update bookmark
echo "Test 5: PUT /api/bookmarks/1 (update tags)"
curl -s -X PUT "$API_URL/1" \
  -H "Content-Type: application/json" \
  -d '{"tags": "motivation,funny,travel"}' | jq '.'
echo ""

# Test 6: Toggle visited
echo "Test 6: PATCH /api/bookmarks/1/visited (mark visited)"
curl -s -X PATCH "$API_URL/1/visited" \
  -H "Content-Type: application/json" \
  -d '{"has_visited": true}' | jq '.'
echo ""

# Test 7: Filter by visited
echo "Test 7: GET /api/bookmarks?visited=true"
curl -s "$API_URL?visited=true" | jq '.bookmarks | length'
echo ""

# Test 8: Delete bookmark
echo "Test 8: DELETE /api/bookmarks/1"
curl -s -X DELETE "$API_URL/1" | jq '.'
echo ""

# Test 9: List bookmarks (should be empty again)
echo "Test 9: GET /api/bookmarks (should be empty)"
curl -s "$API_URL" | jq '.bookmarks | length'
echo ""

echo "✅ API tests complete!"
