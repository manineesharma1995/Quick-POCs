#!/bin/bash

echo "🗑️ Cleaning up existing Jira tickets..."
echo "======================================="

# Load environment variables
source .env

# Get the list of tickets to delete (MDP-9, MDP-10, MDP-11)
TICKETS=("MDP-9" "MDP-10" "MDP-11")

for ticket in "${TICKETS[@]}"; do
    echo "��️ Deleting ticket $ticket..."
    
    response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
        -X DELETE \
        "https://manineesharma1995.atlassian.net/rest/api/3/issue/$ticket" \
        -H "Accept: application/json")
    
    if [ $? -eq 0 ]; then
        echo "✅ Successfully deleted $ticket"
    else
        echo "❌ Failed to delete $ticket"
    fi
done

echo ""
echo "🧹 Cleanup completed!"
echo "🚀 Ready to create new tickets with notifications..."
