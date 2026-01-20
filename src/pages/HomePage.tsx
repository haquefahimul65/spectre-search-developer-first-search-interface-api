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
  const performSearch = async (currentQuery: string, currentOffset: number, append = false) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(currentQuery)}&offset=${currentOffset}&count=20`);
      const data = await res.json() as ApiResponse<SearchResponse>;
      if (data.success && data.data) {
        setLastResponse(data);
        if (append) {
          setResults(prev => [...prev, ...(data.data?.results || [])]);
        } else {
          setResults(data.data.results || []);
        }
        setOffset(currentOffset + (data.data.results?.length || 0));
        if (data.meta?.cached) {
          toast.success('Retrieved from Cache', { duration: 1500 });
        }
      } else {
        toast.error('Search failed', { description: data.error });
      }
    } catch (err) {
      toast.error('Network error', { description: 'Failed to connect to Spectre engine' });
    } finally {
      setIsLoading(false);
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOffset(0);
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
              High-performance scraping engine proxy. Up to 200 results, zero keys required.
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
                  className="bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl px-6 h-12 ml-2 transition-all active:scale-95"
                >
                  {isLoading && offset === 0 ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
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
                    </DialogHeader>
                    <ApiDocs />
                  </DialogContent>
                </Dialog>
                {lastResponse?.meta?.took !== undefined && (
                  <span className="text-xs font-mono text-slate-500">
                    {lastResponse.meta.took}ms | {results.length} total
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="min-h-[400px]">
            {isLoading && offset === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
                <Loader2 className="w-10 h-10 animate-spin text-sky-400" />
                <p className="text-sm font-mono tracking-widest text-sky-400/80 uppercase">Bypassing perimeters...</p>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
                {isDevMode ? (
                  <JsonViewer data={{ results, meta: lastResponse?.meta }} />
                ) : (
                  <>
                    <SearchResults results={results} />
                    {results.length < 200 && (
                       <div className="flex justify-center pt-8">
                         <Button 
                           variant="outline" 
                           onClick={loadMore} 
                           disabled={isLoading}
                           className="border-white/10 hover:bg-white/5 gap-2 px-8"
                         >
                           {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                           Load More Results
                         </Button>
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
                  <p className="font-medium">Direct Scraping Engine Active</p>
                  <p className="text-sm">Enter a query to start multi-page extraction</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className="py-12 border-t border-white/5 text-center text-slate-600">
        <p className="text-xs tracking-widest uppercase font-mono mb-2">Scraping Engine v2.0 • 5m TTL Cache</p>
        <p className="text-[10px] opacity-50">Distributed via Cloudflare Edge</p>
      </footer>
      <Toaster position="bottom-right" theme="dark" richColors />
    </div>
  );
}