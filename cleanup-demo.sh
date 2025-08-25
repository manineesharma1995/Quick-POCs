#!/bin/bash

echo "🧹 Cleaning up for Demo..."
echo "============================"

# Load environment variables
source .env

# List of tickets to delete (MDP-15, MDP-16, MDP-17, MDP-18)
TICKETS=("MDP-15" "MDP-16" "MDP-17" "MDP-18")

echo "🗑️ Deleting test tickets..."

for ticket in "${TICKETS[@]}"; do
    echo "️ Deleting ticket $ticket..."
    
    response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
        -X DELETE \
        "https://manineesharma1995.atlassian.net/rest/api/3/issue/$ticket" \
        -H "Accept: application/json")
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully deleted $ticket"
    else
        echo "❌ Failed to delete $ticket (may already be deleted)"
    fi
done

echo ""
echo "🧹 Cleanup completed!"
echo "�� System is now demo-ready!"
