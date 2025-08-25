#!/bin/bash

echo " Confluence to Jira Automation - One-Click Setup & Run!"
echo "========================================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Navigate to project directory
cd ~/Documents/confluence-jira-automation

# Create .env file with your actual tokens
print_status "Creating .env file with your credentials..."
cat > .env << 'ENV_EOF'
# Confluence Configuration
CONFLUENCE_BASE_URL=https://manineesharma1995.atlassian.net
CONFLUENCE_USERNAME=maninee.sharma1995@gmail.com
CONFLUENCE_API_TOKEN=ATATT3xFfGF0A4Uos_rh_TKqj7rMkLPVOeanKPRdKtSL7yrDEXOStwxXkaFxLOXDyte8sG7ZgAXdg7ze4UWQ5uvs3qas3FmEwe7xVBAWPpi5B1VvnUpFy0qcGRRBDF0pawuPtwiYhgjGyKBp6tcUNA8LGHo0Nm4P6nUSCPzRDkZIXNGb6bZav3c=F7507E09

# Jira Configuration
JIRA_HOST=https://manineesharma1995.atlassian.net
JIRA_EMAIL=maninee.sharma1995@gmail.com
JIRA_API_TOKEN=ATATT3xFfGF0A4Uos_rh_TKqj7rMkLPVOeanKPRdKtSL7yrDEXOStwxXkaFxLOXDyte8sG7ZgAXdg7ze4UWQ5uvs3qas3FmEwe7xVBAWPpi5B1VvnUpFy0qcGRRBDF0pawuPtwiYhgjGyKBp6tcUNA8LGHo0Nm4P6nUSCPzRDkZIXNGb6bZav3c=F7507E09

# Project Configuration
JIRA_PROJECT_KEY=MDP
ENV_EOF

print_success ".env file created with your credentials!"

# Test the dependency parser first
print_status "Testing dependency parser..."
if npm test > /dev/null 2>&1; then
    print_success "Dependency parser test passed!"
else
    print_warning "Dependency parser test failed - continuing anyway..."
fi

echo ""
echo " Ready to run the automation!"
echo "================================"
echo "This will:"
echo "1. Search for your PRD: ' Cursor AI Code Editor - Product Requirements Document (PRD)'"
echo "2. Find the dependencies table"
echo "3. Create Jira tickets:"
echo "   - Configuration → ADELPHI"
echo "   - Visibility → netvis"
echo "   - Incidents → AI Ops"
echo "4. Add label: scm-q1-fy-26 to all tickets"
echo ""

# Ask user if they want to proceed
read -p " Ready to run the automation? (y/n): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Starting automation..."
    echo ""
    npm start
else
    print_warning "Automation cancelled. You can run it later with: npm start"
    echo ""
    echo "📋 To run manually later:"
    echo "   cd ~/Documents/confluence-jira-automation"
    echo "   npm start"
fi
