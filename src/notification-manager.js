export class NotificationManager {
  constructor(config) {
    this.config = config;
    this.notificationMapping = {
      'configuration': {
        assignee: 'adelphi-team-lead@company.com',
        watchers: ['adelphi-dev1@company.com', 'adelphi-dev2@company.com'],
        notificationMessage: 'New configuration dependency ticket created for ADELPHI team'
      },
      'visibility': {
        assignee: 'netvis-team-lead@company.com', 
        watchers: ['netvis-dev1@company.com', 'netvis-dev2@company.com'],
        notificationMessage: 'New visibility dependency ticket created for netvis team'
      },
      'incidents': {
        assignee: 'aiops-team-lead@company.com',
        watchers: ['aiops-dev1@company.com', 'aiops-dev2@company.com'],
        notificationMessage: 'New incidents dependency ticket created for AI Ops team'
      }
    };
  }

  async setupTicketNotifications(ticketKey, dependencyArea) {
    const notification = this.notificationMapping[dependencyArea];
    if (!notification) return;

    try {
      // 1. Assign the ticket to the team lead
      await this.assignTicket(ticketKey, notification.assignee);
      
      // 2. Add watchers for the team
      await this.addWatchers(ticketKey, notification.watchers);
      
      // 3. Add a comment with notification
      await this.addNotificationComment(ticketKey, notification.notificationMessage);
      
      console.log(`✅ Notifications set up for ${ticketKey} (${dependencyArea})`);
    } catch (error) {
      console.error(`❌ Failed to set up notifications for ${ticketKey}:`, error.message);
    }
  }

  async assignTicket(ticketKey, assignee) {
    const response = await fetch(`https://manineesharma1995.atlassian.net/rest/api/3/issue/${ticketKey}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        fields: {
          assignee: { name: assignee }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to assign ticket: ${response.status}`);
    }
  }

  async addWatchers(ticketKey, watchers) {
    for (const watcher of watchers) {
      try {
        await fetch(`https://manineesharma1995.atlassian.net/rest/api/3/issue/${ticketKey}/watchers`, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(watcher)
        });
      } catch (error) {
        console.warn(`⚠️ Could not add watcher ${watcher}: ${error.message}`);
      }
    }
  }

  async addNotificationComment(ticketKey, message) {
    const response = await fetch(`https://manineesharma1995.atlassian.net/rest/api/3/issue/${ticketKey}/comment`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        body: {
          version: 1,
          type: 'doc',
          content: [{
            type: 'paragraph',
            content: [{
              type: 'text',
              text: `🔔 ${message}`
            }]
          }]
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to add comment: ${response.status}`);
    }
  }
}
