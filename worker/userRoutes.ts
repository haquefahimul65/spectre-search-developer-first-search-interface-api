import { Hono } from "hono";
import { Env } from './core-utils';
import type { ApiResponse, SearchResponse, BraveSearchResponse } from '@shared/types';
import { MOCK_SEARCH_RESULTS } from '@shared/mock-data';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
    // Principal Search Endpoint
    app.get('/api/search', async (c) => {
        const query = c.req.query('q');
        const count = parseInt(c.req.query('count') || '10', 10);
        if (!query) {
            return c.json({ success: false, error: 'Query parameter "q" is required' } satisfies ApiResponse, 400);
        }
        const startTime = Date.now();
        const apiKey = c.env.BRAVE_API_KEY;
        if (!apiKey) {
            // Fallback to mock data if no key is present
            const results = MOCK_SEARCH_RESULTS.slice(0, count);
            return c.json({
                success: true,
                data: { results },
                meta: {
                    count: results.length,
                    query,
                    took: Date.now() - startTime,
                    isMock: true
                }
            } satisfies ApiResponse<SearchResponse>);
        }
        try {
            const braveUrl = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${count}`;
            const response = await fetch(braveUrl, {
                headers: {
                    'Accept': 'application/json',
                    'Accept-Encoding': 'gzip',
                    'X-Subscription-Token': apiKey
                }
            });
            if (!response.ok) {
                const errorBody = await response.text();
                console.error('[BRAVE API ERROR]', response.status, errorBody);
                throw new Error(`Upstream search error: ${response.status}`);
            }
            const data = await response.json() as BraveSearchResponse;
            const mappedResults = (data.web?.results || []).map(r => ({
                title: r.title,
                url: r.url,
                description: r.description,
                age: r.age,
                thumbnail: r.thumbnail?.src,
                profile: r.profile
            }));
            return c.json({
                success: true,
                data: { results: mappedResults },
                meta: {
                    count: mappedResults.length,
                    query,
                    took: Date.now() - startTime,
                    isMock: false
                }
            } satisfies ApiResponse<SearchResponse>);
        } catch (error) {
            console.error('[SEARCH API HANDLER] Failed:', error);
            return c.json({ 
                success: false, 
                error: error instanceof Error ? error.message : 'Internal Server Error' 
            } satisfies ApiResponse, 500);
        }
    });
    // Template Demo Endpoints (Preserved)
    app.get('/api/demo', async (c) => {
        const stub = c.env.GlobalDurableObject.get(c.env.GlobalDurableObject.idFromName("global"));
        const data = await stub.getDemoItems();
        return c.json({ success: true, data });
    });
}