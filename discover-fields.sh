#!/bin/bash

echo "🔍 Discovering Jira Custom Fields..."
echo "===================================="

# Load environment variables
source .env

echo "📋 Getting custom field definitions for MDP project..."

# Get all custom fields
response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/rest/api/3/field" \
  -H "Accept: application/json")

if [ $? -eq 0 ]; then
    echo "✅ Successfully retrieved custom fields"
    echo ""
    echo "🔍 Looking for relevant custom fields..."
    
    # Look for fields that might contain themes, insights, impact, etc.
    echo "$response" | grep -i -E "(theme|insight|impact|business|value|priority|effort|capacity|risk)" | head -20
    
    echo ""
    echo "📊 All custom fields (showing first 20):"
    echo "$response" | grep -o '"id":"[^"]*","name":"[^"]*"' | head -20 | sed 's/"/  /g'
    
else
    echo "❌ Failed to retrieve custom fields"
fi
