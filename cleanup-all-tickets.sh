#!/bin/bash

echo "🧹 Comprehensive Ticket Cleanup for Demo..."
echo "============================================"

# Load environment variables
source .env

echo "🔍 Finding all tickets in MDP project..."

# Get all tickets from MDP project
response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/rest/api/3/search?jql=project=MDP&maxResults=100" \
  -H "Accept: application/json")

if [ $? -eq 0 ]; then
    # Extract ticket keys from the response
    tickets=$(echo "$response" | grep -o '"key":"[^"]*"' | cut -d'"' -f4)
    
    if [ -n "$tickets" ]; then
        echo "📋 Found tickets to delete:"
        echo "$tickets" | while read ticket; do
            echo "  - $ticket"
        done
        
        echo ""
        echo "🗑️ Deleting tickets..."
        
        deleted_count=0
        for ticket in $tickets; do
            echo "  Deleting $ticket..."
            
            delete_response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
                -X DELETE \
                "https://manineesharma1995.atlassian.net/rest/api/3/issue/$ticket" \
                -H "Accept: application/json")
            
            if [ $? -eq 0 ]; then
                echo "    ✅ Successfully deleted $ticket"
                ((deleted_count++))
            else
                echo "    ❌ Failed to delete $ticket"
            fi
        done
        
        echo ""
        echo "🎉 Cleanup completed!"
        echo "📊 Deleted $deleted_count tickets"
        
    else
        echo "✅ No tickets found in MDP project"
    fi
else
    echo "❌ Failed to fetch tickets from MDP project"
fi

echo ""
echo "🧹 System is now clean and demo-ready!"
