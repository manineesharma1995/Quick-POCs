import axios from 'axios';
import { NotificationManager } from './notification-manager.js';

export class JiraTicketCreator {
  constructor(config) {
    this.host = config.host;
    this.username = config.username;
    this.apiToken = config.apiToken;
    this.projectKey = config.projectKey;
    this.issueType = config.issue_type || config.issueType || 'Task';
    this.dependencyMapping = config.dependency_mapping;
    this.defaultLabels = config.default_labels || [];
    this.customFields = config.custom_fields || {};
    this.notificationManager = new NotificationManager(config);
    
    console.log('🔧 Jira Ticket Creator initialized with:');
    console.log('  - Host:', this.host);
    console.log('  - Project:', this.projectKey);
    console.log('  - Issue Type:', this.issueType);
    console.log('  - Dependency Mapping:', this.dependencyMapping);
    console.log('  - Default Labels:', this.defaultLabels);
    
    this.client = axios.create({
      baseURL: this.host,
      auth: {
        username: this.username,
        password: this.apiToken
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
  }

  async getAvailableIssueTypes() {
    try {
      console.log(' Fetching available issue types...');
      const response = await this.client.get('/rest/api/3/issuetype');
      const issueTypes = response.data.map(it => ({ name: it.name, id: it.id }));
      console.log('✅ Available issue types:', issueTypes);
      return issueTypes;
    } catch (error) {
      console.log('❌ Could not fetch issue types, using defaults');
      return [{ name: 'Task', id: '10001' }, { name: 'Sub-task', id: '10002' }];
    }
  }

  formatDescriptionADF(dependency, ticketKey) {
    // Create Atlassian Document Format (ADF) description
    const adfDescription = {
      version: 1,
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: `Dependency Area: ${dependency.area}`
            }
          ]
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: `Ticket Key: ${ticketKey}`
            }
          ]
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Source: Cursor AI code editor PRD"
            }
          ]
        },
        {
          type: "paragraph",
          content: []
        }
      ]
    };

    // Add dependency description if available
    if (dependency.description) {
      adfDescription.content.push({
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Description:"
          }
        ]
      });
      
      adfDescription.content.push({
        type: "paragraph",
        content: [
          {
            type: "text",
            text: dependency.description
          }
        ]
      });
      
      adfDescription.content.push({
        type: "paragraph",
        content: []
      });
    }

    // Add labels
    adfDescription.content.push({
      type: "paragraph",
      content: [
        {
          type: "text",
          text: `Labels: ${this.defaultLabels.join(', ')}`
        }
      ]
    });

    // Add timestamp
    adfDescription.content.push({
      type: "paragraph",
      content: [
        {
          type: "text",
          text: `Generated: ${new Date().toISOString()}`
        }
      ]
    });

    return adfDescription;
  }

  async createTicket(dependency) {
    const area = dependency.area.toLowerCase();
    const ticketKey = this.dependencyMapping[area];
    
    if (!ticketKey) {
      console.warn(`⚠️ No ticket key mapping found for area: ${area}`);
      return null;
    }

    console.log(`🎯 Creating ticket for ${area} -> ${ticketKey}`);
    
    // Get custom fields for this dependency area
    const customFields = this.customFields[area] || {};
    
    // Use only the issue types that work in your MDP project
    const issueTypes = ['Idea']; // We know this works
    
    for (const issueType of issueTypes) {
      try {
        console.log(`🔍 Creating ticket with issue type: ${issueType}`);
        
        const ticketData = {
          fields: {
            project: { key: this.projectKey },
            summary: `${ticketKey} - ${area} dependency for Cursor AI code editor`,
            description: {
              version: 1,
              type: 'doc',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: `Dependency Area: ${area}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Ticket Key: ${ticketKey}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Source: Cursor AI code editor PRD' }] },
                { type: 'paragraph', content: [] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Description:' }] },
                { type: 'paragraph', content: [{ type: 'text', text: dependency.description }] },
                { type: 'paragraph', content: [] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Business Context:' }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Theme: ${customFields.theme || 'TBD'}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Business Value: ${customFields.business_value || 'TBD'}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Risk Level: ${customFields.risk_level || 'TBD'}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Estimated Effort: ${customFields.estimated_effort || 'TBD'}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Team Capacity: ${customFields.team_capacity || 'TBD'}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Dependencies: ${customFields.dependencies || 'TBD'}` }] },
                { type: 'paragraph', content: [] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Acceptance Criteria:' }] },
                { type: 'paragraph', content: [{ type: 'text', text: customFields.acceptance_criteria || 'TBD' }] },
                { type: 'paragraph', content: [] },
                { type: 'paragraph', content: [{ type: 'text', text: `Labels: ${this.defaultLabels.join(', ')}` }] },
                { type: 'paragraph', content: [{ type: 'text', text: `Generated: ${new Date().toISOString()}` }] }
              ]
            },
            issuetype: { name: issueType },
            labels: [
              ...this.defaultLabels, 
              area, 
              ticketKey.toLowerCase().replace(' ', '-'),
              // Strategic labels for column visibility and filtering
              `theme-${customFields.theme?.toLowerCase().replace(' ', '-')}`,
              `value-${customFields.business_value?.toLowerCase()}`,
              `effort-${customFields.estimated_effort?.toLowerCase().replace(' ', '-')}`,
              `risk-${customFields.risk_level?.toLowerCase()}`,
              `team-${ticketKey.toLowerCase().replace(' ', '-')}`,
              // Add specific labels for easy filtering
              customFields.theme?.toLowerCase().replace(' ', '-'),
              customFields.business_value?.toLowerCase(),
              customFields.estimated_effort?.toLowerCase().replace(' ', '-'),
              customFields.risk_level?.toLowerCase()
            ],
            priority: { name: customFields.priority || 'Medium' }
          }
        };

        console.log(`📋 Ticket data:`, JSON.stringify(ticketData, null, 2));

        const response = await axios.post(
          `${this.host}/rest/api/3/issue`,
          ticketData,
          {
            auth: {
              username: this.username,
              password: this.apiToken
            },
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data && response.data.key) {
          const ticketKey = response.data.key;
          console.log(`✅ Created Jira ticket: ${ticketKey} for ${area}`);
          console.log(`🎨 Theme: ${customFields.theme}`);
          console.log(` Business Value: ${customFields.business_value}`);
          console.log(`⏱️ Estimated Effort: ${customFields.estimated_effort}`);
          console.log(`️ Labels added: ${ticketData.fields.labels.join(', ')}`);
          
          // Set up notifications for this ticket
          await this.notificationManager.setupTicketNotifications(ticketKey, area);
          
          return {
            key: ticketKey,
            area: area,
            ticketKey: ticketKey,
            theme: customFields.theme,
            url: `${this.host}/browse/${ticketKey}`
          };
        }
      } catch (error) {
        console.log(`❌ Issue type '${issueType}' failed:`, error.response?.data || error.message);
        continue;
      }
    }
    
    throw new Error(`Failed to create ticket for ${area} with any issue type`);
  }

  async updateTicketWithCustomFields(ticketKey, customFields) {
    try {
      console.log(` Updating ticket ${ticketKey} with custom fields...`);
      
      const updateData = {};
      
      // Only add fields that exist and can be updated
      if (customFields.theme) {
        updateData.customfield_10140 = [customFields.theme];
      }
      
      if (customFields.business_value) {
        const impactMap = { 'High': 5, 'Medium': 3, 'Low': 1 };
        updateData.customfield_10152 = impactMap[customFields.business_value] || 3;
      }
      
      if (customFields.estimated_effort) {
        const effortMap = { '1 week': 1, '2 weeks': 2, '3 weeks': 3, '4 weeks': 4, '5+ weeks': 5 };
        updateData.customfield_10116 = effortMap[customFields.estimated_effort] || 3;
      }
      
      if (Object.keys(updateData).length > 0) {
        const response = await axios.put(
          `${this.host}/rest/api/3/issue/${ticketKey}`,
          { fields: updateData },
          {
            auth: {
              username: this.username,
              password: this.apiToken
            },
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          }
        );
        
        if (response.status === 204) {
          console.log(`✅ Successfully updated custom fields for ${ticketKey}`);
        }
      }
    } catch (error) {
      console.log(`⚠️ Warning: Could not update custom fields for ${ticketKey}:`, error.message);
      // Don't fail the ticket creation if custom field update fails
    }
  }

  async createAllTickets(dependencies, config) {
    console.log(`🚀 Creating ${dependencies.length} tickets...`);
    console.log(`🔧 Using config:`, config);
    
    const tickets = [];
    
    for (const dependency of dependencies) {
      try {
        const ticket = await this.createTicket(dependency);
        if (ticket) {
          tickets.push(ticket);
        }
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`Failed to create ticket for ${dependency.area}:`, error.message);
      }
    }
    
    console.log(`✅ Successfully created ${tickets.length} tickets`);
    return tickets;
  }
}
