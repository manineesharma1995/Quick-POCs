#!/bin/bash

echo "🔍 Checking MDP Project Issue Types..."
echo "======================================"

# Load environment variables
source .env

echo "📋 Getting available issue types for MDP project..."

# Get issue types for MDP project specifically
response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/rest/api/3/issuetype" \
  -H "Accept: application/json")

if [ $? -eq 0 ]; then
    echo "✅ Successfully retrieved issue types"
    echo ""
    echo "📋 Available issue types:"
    echo "$response" | grep -o '"name":"[^"]*"' | cut -d'"' -f4 | while read type; do
        echo "  - $type"
    done
    
    echo ""
    echo "🔍 Looking for MDP-specific issue types..."
    
    # Check if there are project-specific issue types
    project_response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
      "https://manineesharma1995.atlassian.net/rest/api/3/project/MDP" \
      -H "Accept: application/json")
    
    if [ $? -eq 0 ]; then
        echo "✅ MDP project details retrieved"
        echo "Project Name: $(echo $project_response | grep -o '"name":"[^"]*"' | cut -d'"' -f4)"
        echo "Project Key: $(echo $project_response | grep -o '"key":"[^"]*"' | cut -d'"' -f4)"
    else
        echo "❌ Could not retrieve MDP project details"
    fi
    
else
    echo "❌ Failed to retrieve issue types"
fi
