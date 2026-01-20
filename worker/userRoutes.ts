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
      'Upgrade-Insecure-Requests': '1',
      'Cache-Control': 'no-cache'
    }
  });
  if (!response.ok) {
    if (response.status === 429 || response.status === 503) {
      throw new Error("Brave Search is temporarily rate-limiting requests. The Spectre engine will retry shortly.");
    }
    throw new Error(`Upstream connection failed: ${response.status}`);
  }
  const html = await response.text();
  const root = parse(html);
  const results: SearchResult[] = [];
  // Robust selector-based parsing
  const resultNodes = root.querySelectorAll('.snippet');
  if (resultNodes.length === 0) {
    // Check for "No results found" message to distinguish from blocking
    const noResults = root.querySelector('#no-results, .no-results');
    if (!noResults && html.length < 1000) {
      throw new Error("Target response was unexpectedly small. Likely bot detection triggered.");
    }
  }
  resultNodes.forEach(node => {
    const titleNode = node.querySelector('.snippet-title, .title, h2');
    const urlNode = node.querySelector('a');
    const descNode = node.querySelector('.snippet-content, .description, .snippet-description, .md-snippet, .text-snippet, .snippet-body, p');
    const ageNode = node.querySelector('.snippet-metadata, .metadata');
    const thumbNode = node.querySelector('.snippet-thumbnail img, img.thumb');
    if (titleNode && urlNode) {
      const title = titleNode.text.trim();
      const link = urlNode.getAttribute('href') || '';
      // Filter out internal brave links if they slip in
      if (link && !link.startsWith('/') && !link.includes('search.brave.com')) {
        const snippetText = node.textContent?.trim() || '';
        const titleStart = snippetText.indexOf(title);
        const potentialDesc = titleStart !== -1 ? snippetText.slice(titleStart + title.length).trim().replace(/^[•\-\u2013\u2014\u2022*]+/g, '').trim().slice(0, 400) : '';
        const description = potentialDesc || (descNode?.text.trim() || '').slice(0, 400);
        results.push({
          title,
          url: link,
          description,
          age: ageNode?.text.trim(),
          thumbnail: thumbNode?.getAttribute('src'),
          source: 'Spectre Scraper'
        });
      }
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
      return c.json({ success: false, error: 'Target query "q" is required for extraction.' }, 400);
    }
    const startTime = Date.now();
    const stub = c.env.GlobalDurableObject.get(c.env.GlobalDurableObject.idFromName("global"));
    try {
      // 1. Check Distributed Cache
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
      // 2. Orchestrated Multi-page Extraction
      let allResults: SearchResult[] = [];
      let currentOffset = offsetParam;
      let consecutiveEmpty = 0;
      // Standard Brave Search results per page ~20. Use steps of 20 for consistent coverage without overlaps/skips.
      const PAGE_STEP = 20;
      while (allResults.length < count && currentOffset < 400) {
        // Randomized safety delays to avoid pattern detection (except first page)
        if (currentOffset > offsetParam) {
          await new Promise(r => setTimeout(r, 1500 + Math.random() * 2000));
        }
        const pageResults = await fetchBravePage(query, currentOffset);
        if (pageResults.length === 0) {
          consecutiveEmpty++;
          if (consecutiveEmpty >= 2) break;
        } else {
          consecutiveEmpty = 0;
        }
        // Deduplicate against already fetched results in this session
        const newUniqueResults = pageResults.filter(pr => !allResults.some(ar => ar.url === pr.url));
        allResults = [...allResults, ...newUniqueResults];
        currentOffset += PAGE_STEP;
      }
      const finalResults = allResults.slice(0, count);
      // 3. Update Distributed Cache (5-min TTL handled in DO)
      if (finalResults.length > 0) {
        await stub.setCachedResults(query, offsetParam, finalResults);
      }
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
      console.error('[EXTRACTION FAILURE]', error);
      return c.json({
        success: false,
        error: error instanceof Error ? error.message : 'Critical Scraper Error'
      }, 500);
    }
  });
}