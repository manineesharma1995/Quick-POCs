#!/bin/bash

echo "🔍 Debugging Authentication & Page Access"
echo "========================================="

# Load environment variables
source .env

echo "📋 Testing with your credentials..."
echo "Username: $CONFLUENCE_USERNAME"
echo "API Token: ${CONFLUENCE_API_TOKEN:0:20}..."

echo ""
echo "1. Testing basic authentication..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/wiki/rest/api/user/current" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "Authentication failed"

echo ""
echo "2. Testing TS space access..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/wiki/rest/api/space/TS" \
  -H "Accept: application/json" | jq '.' 2>/dev/null || echo "Space access failed"

echo ""
echo "3. Listing pages in TS space..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/wiki/rest/api/content?spaceKey=TS&limit=5" \
  -H "Accept: application/json" | jq '.results[] | {id: .id, title: .title, status: .status}' 2>/dev/null || echo "Page listing failed"

echo ""
echo "4. Testing specific page ID 65837..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/wiki/rest/api/content/65837" \
  -H "Accept: application/json" | jq '.id, .title, .status' 2>/dev/null || echo "Page 65837 not found"

echo ""
echo "5. Searching for Cursor AI content..."
curl -s -u "$CONFLUENCE_USERNAME:$CONFLUENCE_API_TOKEN" \
  "https://manineesharma1995.atlassify.net/wiki/rest/api/content/search?cql=space=TS%20AND%20text~%22cursor%22" \
  -H "Accept: application/json" | jq '.results[] | {id: .id, title: .title}' 2>/dev/null || echo "Search failed"
