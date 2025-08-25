import express from 'express';
import { AutomationEngine } from '../src/automation-engine.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Main dashboard for PMs
app.get('/', (req, res) => {
  res.render('dashboard', {
    title: 'PRD to Jira Automation',
    projects: ['MDP', 'PROJ2', 'PROJ3'] // Your Jira projects
  });
});

// Process PRD and create tickets
app.post('/automate', async (req, res) => {
  try {
    const { confluenceUrl, projectKey, pmEmail } = req.body;
    
    const engine = new AutomationEngine({
      confluence: {
        space_key: extractSpaceKey(confluenceUrl),
        prd_title: extractTitle(confluenceUrl)
      },
      jira: {
        project_key: projectKey,
        pm_email: pmEmail
      }
    });
    
    const results = await engine.processPRD();
    
    res.json({
      success: true,
      tickets: results.tickets,
      message: `Successfully created ${results.tickets.length} tickets`
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(port, () => {
  console.log(`🚀 Corporate PRD Automation running on port ${port}`);
});
