import { DurableObject } from "cloudflare:workers";
import type { SearchResult } from '@shared/types';
interface CachedQuery {
  results: SearchResult[];
  timestamp: number;
}
export class GlobalDurableObject extends DurableObject {
    private CACHE_TTL = 300 * 1000; // 5 minutes in ms
    async getCachedResults(query: string, offset: number): Promise<SearchResult[] | null> {
      const key = `cache_${query}_${offset}`;
      const cached = await this.ctx.storage.get<CachedQuery>(key);
      if (cached) {
        const isExpired = Date.now() - cached.timestamp > this.CACHE_TTL;
        if (!isExpired) {
          return cached.results;
        }
        // Cleanup expired
        await this.ctx.storage.delete(key);
      }
      return null;
    }
    async setCachedResults(query: string, offset: number, results: SearchResult[]): Promise<void> {
      const key = `cache_${query}_${offset}`;
      const data: CachedQuery = {
        results,
        timestamp: Date.now()
      };
      await this.ctx.storage.put(key, data);
    }
    // Template legacy methods kept for compatibility
    async getCounterValue(): Promise<number> {
      return (await this.ctx.storage.get("counter_value")) || 0;
    }
    async increment(amount = 1): Promise<number> {
      let value: number = (await this.ctx.storage.get("counter_value")) || 0;
      value += amount;
      await this.ctx.storage.put("counter_value", value);
      return value;
    }
    async getDemoItems(): Promise<any[]> {
      return (await this.ctx.storage.get("demo_items")) || [];
    }
}