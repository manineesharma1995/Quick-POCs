#!/bin/bash

echo "🔍 Checking Jira Email Configuration..."
echo "======================================"

# Load environment variables
source .env

echo "�� Testing Jira email configuration..."

# Check if Jira can send emails by looking at notification settings
response=$(curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" \
  "https://manineesharma1995.atlassian.net/rest/api/3/myself" \
  -H "Accept: application/json")

if [ $? -eq 0 ]; then
    echo "✅ Jira API connection successful"
    echo "👤 User: $(echo $response | grep -o '"displayName":"[^"]*"' | cut -d'"' -f4)"
else
    echo "❌ Jira API connection failed"
fi

echo ""
echo "📋 Next steps to check:"
echo "1. Go to: https://manineesharma1995.atlassian.net/secure/ViewProfile.jspa"
echo "2. Click 'Edit Profile'"
echo "3. Check 'Email notifications' section"
echo "4. Verify your email is correct and notifications are enabled"
