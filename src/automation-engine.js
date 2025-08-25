import { ConfluenceClient } from './confluence-client.js';
import { DependencyParser } from './dependency-parser.js';
import { JiraTicketCreator } from './jira-ticket-creator.js';
import yaml from 'yaml';
import fs from 'fs/promises';

export class AutomationEngine {
  constructor(config) {
    this.confluence = new ConfluenceClient(config.confluence);
    this.dependencyParser = new DependencyParser();
    this.jira = new JiraTicketCreator(config.jira);
    this.config = config;
  }

  async processPRD() {
    try {
      console.log('🚀 Starting PRD dependency processing...');
      console.log(` Target PRD: ${this.config.confluence.prd_title}`);
      
      // Search for the PRD in Confluence (with optional page ID)
      const prdPage = await this.confluence.searchPRD(
        this.config.confluence.prd_title,
        this.config.confluence.page_id
      );
      
      if (!prdPage) {
        throw new Error('PRD not found');
      }
      
      console.log(`📄 Found PRD: ${prdPage.title} (ID: ${prdPage.id})`);
      
      // Get the PRD content
      const content = await this.confluence.getPageContent(prdPage.id);
      
      if (!content || content.length === 0) {
        throw new Error('PRD content is empty or could not be retrieved');
      }
      
      // Parse dependencies from the content
      const dependencies = this.dependencyParser.findDependenciesTable(content);
      
      if (dependencies.length === 0) {
        console.log('⚠️ No dependencies found in the PRD');
        console.log('📄 PRD content preview:');
        console.log(content.substring(0, 500) + '...');
        return { dependencies: [], tickets: [] };
      }
      
      console.log(`🔍 Found ${dependencies.length} dependencies:`);
      dependencies.forEach(dep => {
        console.log(`  - ${dep.area}: ${dep.description}`);
      });
      
      // Create Jira tickets for each dependency
      const tickets = await this.jira.createAllTickets(dependencies, this.config.jira);
      
      // Save results
      const results = {
        prd: {
          title: prdPage.title,
          id: prdPage.id,
          url: prdPage._links?.webui || `https://manineesharma1995.atlassian.net/wiki/spaces/TS/pages/${prdPage.id}`
        },
        dependencies,
        tickets,
        timestamp: new Date().toISOString()
      };
      
      await this.saveResults(results);
      
      return results;
      
    } catch (error) {
      console.error('❌ Automation failed:', error);
      throw error;
    }
  }

  async saveResults(results) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `dependency-results-${timestamp}.json`;
    
    await fs.writeFile(filename, JSON.stringify(results, null, 2));
    console.log(`💾 Results saved to: ${filename}`);
  }
}
