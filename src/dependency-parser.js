export class DependencyParser {
  constructor() {
    this.areas = ['configuration', 'visibility', 'incidents'];
  }

  findDependenciesTable(content) {
    const text = content
      .replace(/<[^>]+>/g, '\n')   // strip HTML tags to plain-ish text
      .replace(/&nbsp;|&amp;|&lt;|&gt;/g, ' ');
    const lines = text.split(/\r?\n/);

    const tableLines = [];
    for (const ln of lines) {
      if (/\|/.test(ln) || /\t/.test(ln)) tableLines.push(ln);
    }
    const deps = tableLines.length ? this.parseTable(tableLines) : this.searchFreeText(lines);
    return deps;
  }

  parseTable(lines) {
    const deps = [];
    for (const line of lines) {
      const cells = line.split(/\||\t/).map(c => c.trim()).filter(Boolean);
      if (cells.length < 2) continue;
      const area = this.extractArea(cells.join(' | '));
      if (area) deps.push({ area, description: cells.join(' - '), line: line.trim() });
    }
    return deps;
  }

  searchFreeText(lines) {
    const deps = [];
    for (const line of lines) {
      const area = this.extractArea(line);
      if (area) deps.push({ area, description: line.trim(), line: line.trim() });
    }
    return deps;
  }

  extractArea(s) {
    const L = s.toLowerCase();
    return this.areas.find(a => L.includes(a)) || null;
  }
}
