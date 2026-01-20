import React, { useState } from 'react';
import { Search, Code2, Globe, Sparkles, Loader2, Info, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Toaster, toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SearchResults } from '@/components/SearchResults';
import { JsonViewer } from '@/components/JsonViewer';
import { ApiDocs } from '@/components/ApiDocs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ApiResponse, SearchResponse, SearchResult } from '@shared/types';
export function HomePage() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDevMode, setIsDevMode] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [lastResponse, setLastResponse] = useState<ApiResponse<SearchResponse> | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const performSearch = async (currentQuery: string, currentOffset: number, append = false) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(currentQuery)}&offset=${currentOffset}&count=20`);
      const data = await res.json() as ApiResponse<SearchResponse>;
      if (data.success && data.data) {
        setLastResponse(data);
        const newResults = data.data.results || [];
        if (append) {
          setResults(prev => {
            const newUniqueResults = newResults.filter(nr => !prev.some(r => r.url === nr.url));
            if (newUniqueResults.length === 0) {
              setHasMore(false);
              toast.info('Reached end of results');
            }
            return [...prev, ...newUniqueResults];
          });
        } else {
          setResults(newResults);
          setHasMore(true);
        }
        // Use logic consistent with worker offset increments
        setOffset(currentOffset + newResults.length);
        if (data.meta?.cached) {
          toast.success('Retrieved from Cache', { duration: 1500 });
        }
      } else {
        toast.error('Search engine returned an error', {
          description: data.error || 'The scraping attempt failed. Please try again in a moment.'
        });
      }
    } catch (err) {
      toast.error('Network error', { description: 'Failed to connect to the Spectre engine. Check your connection.' });
    } finally {
      setIsLoading(false);
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOffset(0);
    setHasMore(true);
    performSearch(query, 0, false);
  };
  const loadMore = () => {
    if (isLoading || !query) return;
    performSearch(query, offset, true);
  };
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-sky-500/30">
      <ThemeToggle className="fixed top-4 right-4" />
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-sky-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[120px]" />
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 md:py-20 lg:py-24 space-y-12 relative z-10">
          <div className="flex flex-col items-center text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-pink-500 flex items-center justify-center shadow-primary floating mb-2">
              <Sparkles className="w-8 h-8 text-white rotating" />
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-black tracking-tight text-white">
              SPECTRE<span className="text-sky-400">.</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-lg">
              Stealth scraping engine. High-volume web extraction with sub-100ms distributed caching.
            </p>
          </div>
          <div className="space-y-6">
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-sky-500 to-pink-500 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
              <div className="relative flex items-center bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 pl-6 shadow-2xl">
                <Search className="w-5 h-5 text-slate-500 mr-3" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Scrape the web..."
                  className="bg-transparent border-none text-white placeholder:text-slate-500 focus-visible:ring-0 text-lg h-12 flex-1"
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl px-6 h-12 ml-2 transition-all active:scale-95 min-w-[100px]"
                >
                  {isLoading && offset === 0 ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Search'}
                </Button>
              </div>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-4 px-2">
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5">
                <Switch
                  id="dev-mode"
                  checked={isDevMode}
                  onCheckedChange={setIsDevMode}
                  className="data-[state=checked]:bg-pink-500"
                />
                <Label htmlFor="dev-mode" className="text-xs font-mono font-bold cursor-pointer flex items-center gap-2">
                  <Code2 className="w-3.5 h-3.5" /> DEV MODE
                </Label>
              </div>
              <div className="flex items-center gap-4">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-xs text-slate-400 hover:text-white flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5" /> API DOCS
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl bg-[#0f172a] border-white/10 text-slate-200">
                    <DialogHeader>
                      <DialogTitle className="text-white">Spectre Scraping API</DialogTitle>
                      <DialogDescription className="text-slate-400 text-sm">Learn how to integrate the Spectre scraping API endpoints with your applications.</DialogDescription>
                    </DialogHeader>
                    <ApiDocs />
                  </DialogContent>
                </Dialog>
                {lastResponse?.meta?.took !== undefined && (
                  <span className="text-xs font-mono text-slate-500">
                    {lastResponse.meta.took}ms | {results.length} results
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="min-h-[400px]">
            {isLoading && offset === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
                <Loader2 className="w-10 h-10 animate-spin text-sky-400" />
                <p className="text-sm font-mono tracking-widest text-sky-400/80 uppercase">Infiltrating targets...</p>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
                {isDevMode ? (
                  <JsonViewer data={{ results, meta: lastResponse?.meta }} />
                ) : (
                  <>
                    <SearchResults results={results} />
                    {hasMore && results.length < 1000 && (
                       <div className="flex flex-col items-center justify-center pt-8 gap-4">
                         <Button
                           variant="outline"
                           onClick={loadMore}
                           disabled={isLoading}
                           className="border-white/10 hover:bg-white/5 gap-2 px-8 min-w-[200px]"
                         >
                           {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                           {isLoading ? 'Fetching deep results...' : 'Load More Results'}
                         </Button>
                         {isLoading && (
                           <p className="text-[10px] text-muted-foreground font-mono animate-pulse">
                             Sequential multi-page extraction active...
                           </p>
                         )}
                       </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-4 opacity-40 grayscale">
                <div className="p-6 rounded-full border border-dashed border-white/20">
                  <Info className="w-12 h-12 text-slate-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Direct Scraping Engine Ready</p>
                  <p className="text-sm">Initiate extraction to bypass standard search limits</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className="py-12 border-t border-white/5 text-center text-slate-600">
        <p className="text-xs tracking-widest uppercase font-mono mb-2">Spectre Edge v2.1 • Distributed Scraper</p>
        <p className="text-[10px] opacity-50">Proprietary bypass logic active • Non-attributable extraction</p>
      </footer>
      <Toaster position="bottom-right" theme="dark" richColors />
    </div>
  );
}