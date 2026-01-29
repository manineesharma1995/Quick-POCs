# Google ADK + Google Calendar MCP Server

A Google Calendar agent built with [Google Agent Development Kit (ADK)](https://google.github.io/adk-docs/) using a [Google Calendar MCP server](https://github.com/nspady/google-calendar-mcp) for calendar operations.

## Project Structure

```
google-adk-gcal-mcp/
├── gcal_agent/
│   ├── __init__.py       # Package marker
│   ├── agent.py          # ADK agent with GCal MCP toolset
│   └── .env              # API keys (fill in your values)
├── requirements.txt      # Python dependencies
├── .env.example          # Environment variable template
└── README.md
```

## Prerequisites

- Python 3.9+
- Node.js / npm (for the Google Calendar MCP server via `npx`)
- A Google Cloud project with the **Google Calendar API** enabled
- OAuth 2.0 credentials (Desktop app type)
- A Gemini API key

## Setup

### 1. Install Python dependencies

```bash
cd google-adk-gcal-mcp
pip install -r requirements.txt
```

### 2. Get a Gemini API key

Go to [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.

### 3. Set up Google Calendar OAuth credentials

1. Go to the [Google Cloud Console](https://console.cloud.google.com)
2. Create or select a project
3. Enable the **Google Calendar API**
4. Go to **APIs & Services > Credentials**
5. Click **Create Credentials > OAuth client ID**
6. Select **Desktop app** as the application type
7. Download the credentials JSON file
8. In the **OAuth consent screen**, add your email as a test user

> **Tip:** Test mode tokens expire after 7 days. To avoid re-auth, publish your app to production (no verification needed for personal use).

### 4. Configure environment variables

Edit `gcal_agent/.env`:

```env
GOOGLE_API_KEY=your-gemini-api-key
GOOGLE_GENAI_USE_VERTEXAI=0
GOOGLE_OAUTH_CREDENTIALS=/absolute/path/to/your/gcp-oauth.keys.json
```

### 5. Run the agent

**Web UI (recommended for development):**

```bash
cd google-adk-gcal-mcp
adk web
```

Then open http://localhost:8000 and select `gcal_agent` from the dropdown.

**CLI mode:**

```bash
cd google-adk-gcal-mcp
adk run gcal_agent
```

### 6. First-time authentication

On the first run, the Google Calendar MCP server will open a browser window for OAuth authentication. Grant the requested calendar permissions. The token is cached for subsequent runs.

## Available Calendar Tools

| Tool | Description |
|------|-------------|
| `list-calendars` | List all available calendars |
| `list-events` | Query events with date filtering |
| `get-event` | Get specific event details by ID |
| `search-events` | Search events by text query |
| `create-event` | Create a new calendar event |
| `update-event` | Modify an existing event |
| `delete-event` | Remove an event |
| `respond-to-event` | Accept/decline invitations |
| `get-freebusy` | Check availability across calendars |
| `get-current-time` | Get current date/time in calendar timezone |
| `list-colors` | View available event colors |
| `manage-accounts` | Add/remove connected Google accounts |

## Example Prompts

- "What's on my calendar today?"
- "Schedule a team standup tomorrow at 10am for 30 minutes"
- "Find all meetings with John next week"
- "Am I free on Friday afternoon?"
- "Delete the 3pm meeting today"
- "Move my dentist appointment to next Thursday"
