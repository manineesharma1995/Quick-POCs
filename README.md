# Confluence → Jira Dependency Automation

1) Put your credentials in **.env** (copied from .env.example).
2) Edit **config.yaml** (space key, PRD title, mappings).
3) Run tests with `npm test` then `npm start` to create tickets.

**Note:** Some Jira Cloud sites require assignee *accountId* instead of *name*. If assignment fails, remove `defaultAssignee` in config.yaml or adapt it.
