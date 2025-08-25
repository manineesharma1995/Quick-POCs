#!/bin/bash

echo "🔍 Debugging 404 Error - Confluence to Jira Automation"
echo "======================================================="

# Load environment variables
source .env

echo "📋 Current Configuration:"
echo "Confluence URL: $CONFLUENCE_BASE_URL"
echo "Username: $CONFLUENCE_USERNAME"
echo "API Token: ${CONFLUENCE_API_TOKEN:0:20}..."
echo "Page ID: 65837"
echo "Space: TS"
echo ""

# Test basic connectivity
echo " Testing basic connectivity..."
curl -s -I "$CONFLUENCE_BASE_URL" | head -1

echo ""
echo "🔍 Testing different Confluence API endpoints..."

# Test 1: Basic v2 API
echo "1. Testing v2 API endpoint..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "$CONFLUENCE_BASE_URL/wiki/api/v2/pages/65837" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "v2 API failed"

echo ""
echo "2. Testing v1 API endpoint..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "$CONFLUENCE_BASE_URL/wiki/rest/api/content/65837" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "v1 API failed"

echo ""
echo "3. Testing cloud API endpoint..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "$CONFLUENCE_BASE_URL/rest/api/content/65837" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "Cloud API failed"

echo ""
echo "4. Testing space-specific endpoint..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "$CONFLUENCE_BASE_URL/wiki/rest/api/content?spaceKey=TS&limit=1" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "Space API failed"

echo ""
echo "5. Testing search endpoint..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "$CONFLUENCE_BASE_URL/wiki/rest/api/content/search?cql=space=TS%20AND%20text~%22cursor%20ai%22" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "Search API failed"

echo ""
echo " Checking if page exists in different ways..."

# Test page existence
echo "6. Testing page existence with different IDs..."
for id in "65837" "65837-1" "65837-2"; do
  echo "   Testing ID: $id"
  curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
    "$CONFLUENCE_BASE_URL/wiki/rest/api/content/$id" \
    -H "Accept: application/json" | jq '.id, .title, .status' 2>/dev/null || echo "   Failed"
done
