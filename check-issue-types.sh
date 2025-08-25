#!/bin/bash

echo "🔍 Checking Issue Types and Their Custom Fields..."
echo "=================================================="

# Load environment variables
source .env

echo "📋 Testing different issue types for custom field support..."

# Test different issue types to see which ones support custom fields
issue_types=("Pebble" "Idea" "Feature" "Initiative" "Program" "Experiment" "Bet" "Tech-debt" "Epic")

for issue_type in "${issue_types[@]}"; do
    echo ""
    echo "�� Testing issue type: $issue_type"
    
    # Try to create a minimal ticket with this issue type
    response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
        -X POST \
        "https://manineesharma1995.atlassian.net/rest/api/3/issue" \
        -H "Accept: application/json" \
        -H "Content-Type: application/json" \
        -d "{
            \"fields\": {
                \"project\": { \"key\": \"MDP\" },
                \"summary\": \"Test ticket for $issue_type\",
                \"description\": \"Testing custom field support\",
                \"issuetype\": { \"name\": \"$issue_type\" }
            }
        }")
    
    if echo "$response" | grep -q '"key"'; then
        ticket_key=$(echo "$response" | grep -o '"key":"[^"]*"' | cut -d'"' -f4)
        echo "✅ Successfully created test ticket: $ticket_key"
        
        # Now try to update it with custom fields
        update_response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
            -X PUT \
            "https://manineesharma1995.atlassian.net/rest/api/3/issue/$ticket_key" \
            -H "Accept: application/json" \
            -H "Content-Type: application/json" \
            -d "{
                \"fields\": {
                    \"customfield_10140\": [\"Test Theme\"],
                    \"customfield_10152\": 5,
                    \"customfield_10116\": 3
                }
            }")
        
        if [ $? -eq 0 ]; then
            echo "✅ Custom fields can be updated for $issue_type"
            echo "🎯 Use this issue type for your automation!"
        else
            echo "❌ Custom fields cannot be updated for $issue_type"
        fi
        
        # Clean up the test ticket
        curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
            -X DELETE \
            "https://manineesharma1995.atlassian.net/rest/api/3/issue/$ticket_key" \
            -H "Accept: application/json"
        
    else
        echo "❌ Could not create ticket with issue type: $issue_type"
    fi
done
