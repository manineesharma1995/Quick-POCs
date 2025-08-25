import { DependencyParser } from './src/dependency-parser.js';

(async () => {
  const parser = new DependencyParser();
  const sample = `
| Dependency Area | Description |
|-----------------|-------------|
| Configuration   | User prefs and editor settings |
| Visibility      | Insights display and code intel |
| Incidents       | Error handling & monitoring |
`;
  const deps = parser.findDependenciesTable(sample);
  console.log('Parsed dependencies:', deps);
})();
