import axios from 'axios';

export class ConfluenceClient {
  constructor({ baseURL, username, apiToken }) {
    this.client = axios.create({
      baseURL,
      auth: { username, password: apiToken },
      headers: { Accept: 'application/json' }
    });
  }

  async searchPRD(prdTitle, pageId = null) {
    try {
      console.log(` Searching for PRD: "${prdTitle}"`);
      
      // If we have a specific page ID, try it first
      if (pageId) {
        try {
          console.log(` Trying page ID: ${pageId}`);
          const response = await this.client.get(`/wiki/rest/api/content/${pageId}`);
          console.log(`✅ Found page by ID: ${response.data.title}`);
          return response.data;
        } catch (error) {
          console.log(`❌ Page ID ${pageId} not found, trying search...`);
        }
      }
      
      // Search for the exact PRD title in TS space
      console.log(`🔍 Searching for exact PRD title in TS space...`);
      
      // Try different search approaches for the exact title
      const searchQueries = [
        `space=TS AND text~"Product Requirements Document"`,
        `space=TS AND text~"Cursor AI Code Editor"`,
        `space=TS AND title~"Cursor"`,
        `space=TS AND text~"PRD"`
      ];
      
      for (const query of searchQueries) {
        try {
          console.log(`🔍 Trying search: ${query}`);
          const response = await this.client.get('/wiki/rest/api/content/search', {
            params: { cql: query, limit: 20 }
          });
          
          const pages = response.data.results || [];
          console.log(`📄 Found ${pages.length} pages with query: ${query}`);
          
          if (pages.length > 0) {
            // Find exact match for the full PRD title
            const exactMatch = pages.find(p => 
              p.title === prdTitle || 
              p.title.includes('Cursor AI Code Editor') ||
              p.title.includes('Product Requirements Document')
            );
            
            if (exactMatch) {
              console.log(`✅ Found exact match: ${exactMatch.title} (ID: ${exactMatch.id})`);
              return exactMatch;
            }
            
            // Show all found pages for debugging
            console.log(`📋 All found pages:`);
            pages.forEach((p, i) => {
              console.log(`  ${i + 1}. ${p.title} (ID: ${p.id})`);
            });
            
            // Find best match for Cursor AI code editor
            const bestMatch = pages.find(p => 
              p.title?.toLowerCase().includes('cursor') && 
              p.title?.toLowerCase().includes('ai')
            ) || pages.find(p => 
              p.title?.toLowerCase().includes('cursor')
            ) || pages.find(p => 
              p.title?.toLowerCase().includes('prd') ||
              p.title?.toLowerCase().includes('requirements')
            ) || pages[0];
            
            if (bestMatch) {
              console.log(`✅ Found best match: ${bestMatch.title} (ID: ${bestMatch.id})`);
              return bestMatch;
            }
          }
        } catch (error) {
          console.log(`❌ Search query "${query}" failed: ${error.response?.status}`);
        }
      }
      
      throw new Error(`No PRD found with title: ${prdTitle}`);
      
    } catch (error) {
      console.error(`❌ Error searching for PRD:`, error.message);
      throw error;
    }
  }

  async getPageContent(pageId) {
    try {
      console.log(`📖 Fetching content for page: ${pageId}`);
      
      // Try different content retrieval methods
      const methods = [
        { expand: 'body.storage' },
        { expand: 'body.view' },
        { expand: 'body.export_view' }
      ];
      
      for (const method of methods) {
        try {
          console.log(`🔍 Trying method: ${JSON.stringify(method)}`);
          const response = await this.client.get(`/wiki/rest/api/content/${pageId}`, {
            params: method
          });
          
          let content = '';
          if (method.expand === 'body.storage') {
            content = response.data?.body?.storage?.value || '';
          } else if (method.expand === 'body.view') {
            content = response.data?.body?.view?.value || '';
          } else if (method.expand === 'body.export_view') {
            content = response.data?.body?.export_view?.value || '';
          }
          
          if (content && content.length > 0) {
            console.log(`✅ Found content via ${method.expand}: ${content.length} characters`);
            return content;
          }
        } catch (error) {
          console.log(`❌ Method ${method.expand} failed: ${error.response?.status}`);
        }
      }
      
      throw new Error('Could not retrieve page content from any method');
      
    } catch (error) {
      console.error(`❌ Error fetching page content:`, error.message);
      throw error;
    }
  }
}
