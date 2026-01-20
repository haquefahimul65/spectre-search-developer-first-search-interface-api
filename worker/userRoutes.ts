import { Hono } from "hono";
import { Env } from './core-utils';
import type { ApiResponse, SearchResponse, SearchResult } from '@shared/types';
import { parse } from 'node-html-parser';
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1'
];
async function fetchBravePage(query: string, offset: number): Promise<SearchResult[]> {
  const url = `https://search.brave.com/search?q=${encodeURIComponent(query)}&offset=${offset}`;
  const ua = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
  const response = await fetch(url, {
    headers: {
      'User-Agent': ua,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Referer': 'https://search.brave.com/',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'same-origin',
      'Upgrade-Insecure-Requests': '1'
    }
  });
  if (!response.ok) {
    if (response.status === 429 || response.status === 503) {
      throw new Error("Brave Search is currently rate-limiting or blocking requests. Try again later.");
    }
    throw new Error(`Scraping failed with status: ${response.status}`);
  }
  const html = await response.text();
  const root = parse(html);
  const results: SearchResult[] = [];
  // Selector-based parsing for Brave Search Results
  const resultNodes = root.querySelectorAll('.snippet');
  resultNodes.forEach(node => {
    const titleNode = node.querySelector('.snippet-title, .title');
    const urlNode = node.querySelector('a');
    const descNode = node.querySelector('.snippet-content, .description');
    const ageNode = node.querySelector('.snippet-metadata');
    const thumbNode = node.querySelector('.snippet-thumbnail img');
    if (titleNode && urlNode) {
      results.push({
        title: titleNode.text.trim(),
        url: urlNode.getAttribute('href') || '',
        description: descNode?.text.trim() || '',
        age: ageNode?.text.trim(),
        thumbnail: thumbNode?.getAttribute('src'),
        source: 'Brave Scraper'
      });
    }
  });
  return results;
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/search', async (c) => {
    const query = c.req.query('q');
    const countParam = parseInt(c.req.query('count') || '10', 10);
    const offsetParam = parseInt(c.req.query('offset') || '0', 10);
    const count = Math.min(Math.max(countParam, 1), 200);
    if (!query) {
      return c.json({ success: false, error: 'Query "q" is required' }, 400);
    }
    const startTime = Date.now();
    const stub = c.env.GlobalDurableObject.get(c.env.GlobalDurableObject.idFromName("global"));
    try {
      // 1. Check Cache
      const cached = await stub.getCachedResults(query, offsetParam);
      if (cached) {
        return c.json({
          success: true,
          data: { results: cached.slice(0, count) },
          meta: {
            count: Math.min(cached.length, count),
            query,
            took: Date.now() - startTime,
            offset: offsetParam,
            cached: true
          }
        } satisfies ApiResponse<SearchResponse>);
      }
      // 2. Multi-page Scraping Orchestrator
      let allResults: SearchResult[] = [];
      let currentOffset = offsetParam;
      const pagesToFetch = Math.ceil(count / 10);
      for (let i = 0; i < pagesToFetch; i++) {
        // Randomized delay to avoid detection (except first page)
        if (i > 0) {
          await new Promise(r => setTimeout(r, 200 + Math.random() * 600));
        }
        const pageResults = await fetchBravePage(query, currentOffset);
        if (pageResults.length === 0) break;
        allResults = [...allResults, ...pageResults];
        currentOffset += pageResults.length;
        if (allResults.length >= count) break;
      }
      const finalResults = allResults.slice(0, count);
      // 3. Store in Cache
      await stub.setCachedResults(query, offsetParam, finalResults);
      return c.json({
        success: true,
        data: { results: finalResults },
        meta: {
          count: finalResults.length,
          query,
          took: Date.now() - startTime,
          offset: offsetParam,
          hasMore: finalResults.length >= count
        }
      } satisfies ApiResponse<SearchResponse>);
    } catch (error) {
      console.error('[SCRAPE ERROR]', error);
      return c.json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal Scraper Error'
      }, 500);
    }
  });
}