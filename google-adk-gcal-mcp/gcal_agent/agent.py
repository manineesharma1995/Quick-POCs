import os

from google.adk.agents import Agent
from google.adk.tools.mcp_tool.mcp_toolset import MCPToolset, StdioConnectionParams

GOOGLE_OAUTH_CREDENTIALS = os.getenv(
    "GOOGLE_OAUTH_CREDENTIALS", "gcp-oauth.keys.json"
)

root_agent = Agent(
    name="gcal_agent",
    model="gemini-2.5-flash",
    description="A Google Calendar assistant that can manage your calendar events.",
    instruction="""You are a helpful Google Calendar assistant. You can help users manage
their calendar by listing, creating, updating, searching, and deleting events.

When the user asks about their schedule, use the list-events tool to fetch upcoming events.
When creating events, confirm the details (title, date, time, duration) before proceeding.
When updating or deleting events, always confirm the specific event with the user first.

Format dates and times in a human-friendly way. If the user gives a relative date
(like "tomorrow" or "next Monday"), interpret it correctly based on the current time
which you can get using the get-current-time tool.

Always be concise and clear in your responses.""",
    tools=[
        MCPToolset(
            connection_params=StdioConnectionParams(
                server_program="npx",
                args=["@cocal/google-calendar-mcp"],
                env={
                    "GOOGLE_OAUTH_CREDENTIALS": GOOGLE_OAUTH_CREDENTIALS,
                },
            ),
        ),
    ],
)
