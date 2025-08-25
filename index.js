import dotenv from 'dotenv';
import yaml from 'yaml';
import fs from 'fs/promises';
import { AutomationEngine } from './src/automation-engine.js';

dotenv.config();

(async () => {
  console.log('Confluence → Jira Dependency Automation');
  console.log('=======================================');

  const cfgYaml = await fs.readFile('./config.yaml', 'utf8');
  const cfg = yaml.parse(cfgYaml);

  // env overrides
  cfg.confluence.baseURL = process.env.CONFLUENCE_BASE_URL || cfg.confluence.baseURL;
  cfg.confluence.username = process.env.CONFLUENCE_USERNAME || cfg.confluence.username;
  cfg.confluence.apiToken = process.env.CONFLUENCE_API_TOKEN || cfg.confluence.apiToken;

  cfg.jira.host = process.env.JIRA_HOST || cfg.jira.host;
  cfg.jira.username = process.env.JIRA_EMAIL || cfg.jira.username;
  cfg.jira.apiToken = process.env.JIRA_API_TOKEN || cfg.jira.apiToken;
  cfg.jira.projectKey = process.env.JIRA_PROJECT_KEY || cfg.jira.projectKey;

  for (const path of [
    'confluence.baseURL','confluence.username','confluence.apiToken',
    'jira.host','jira.username','jira.apiToken','jira.projectKey'
  ]) {
    const v = path.split('.').reduce((o,k)=>o?.[k], cfg);
    if (!v) throw new Error(`Missing config: ${path}`);
  }

  const engine = new AutomationEngine(cfg);
  const res = await engine.processPRD();

  console.log('\nSummary');
  console.log('-------');
  console.log(`Dependencies found: ${res.dependencies.length}`);
  console.log(`Tickets created:    ${res.tickets.length}`);
  res.tickets.forEach(t => console.log(` - ${t.key}: ${t.summary} (${t.url})`));
})();
