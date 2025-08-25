import { WebClient } from '@slack/web-api';
import { AutomationEngine } from '../src/automation-engine.js';

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export class SlackBot {
  constructor() {
    this.engine = new AutomationEngine();
  }

  async handleCommand(command, channel, user) {
    if (command.startsWith('/prd-automate')) {
      const [_, confluenceUrl, projectKey] = command.split(' ');
      
      try {
        await slack.chat.postMessage({
          channel,
          text: `🔄 Processing PRD automation for ${projectKey}...`
        });
        
        const results = await this.engine.processPRD({
          confluenceUrl,
          projectKey,
          pmEmail: user
        });
        
        await slack.chat.postMessage({
          channel,
          text: `✅ Successfully created ${results.tickets.length} tickets!\n${results.tickets.map(t => `• ${t.key}: ${t.summary}`).join('\n')}`
        });
        
      } catch (error) {
        await slack.chat.postMessage({
          channel,
          text: `❌ Automation failed: ${error.message}`
        });
      }
    }
  }
}
