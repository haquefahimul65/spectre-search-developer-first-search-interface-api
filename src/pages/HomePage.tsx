import React, { useState, useEffect } from 'react';
import { Search, Code2, Globe, Sparkles, Loader2, Info } from 'lucide-react';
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
import type { ApiResponse, SearchResponse } from '@shared/types';
export function HomePage() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDevMode, setIsDevMode] = useState(false);
  const [response, setResponse] = useState<ApiResponse<SearchResponse> | null>(null);
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json() as ApiResponse<SearchResponse>;
      if (data.success) {
        setResponse(data);
        if (data.meta?.isMock) {
          toast.info('Demo Mode Active', {
            description: 'No BRAVE_API_KEY found. Showing mock results.',
            duration: 3000
          });
        }
      } else {
        toast.error('Search failed', { description: data.error });
      }
    } catch (err) {
      toast.error('Network error', { description: 'Failed to connect to Spectre API' });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-sky-500/30">
      <ThemeToggle className="fixed top-4 right-4" />
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-sky-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[120px]" />
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 md:py-20 lg:py-24 space-y-12 relative z-10">
          {/* Header & Brand */}
          <div className="flex flex-col items-center text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-pink-500 flex items-center justify-center shadow-primary floating mb-2">
              <Sparkles className="w-8 h-8 text-white rotating" />
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-black tracking-tight text-white">
              SPECTRE<span className="text-sky-400">.</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-lg">
              The privacy-first search engine for developers. High fidelity data proxy for Brave Search.
            </p>
          </div>
          {/* Search Bar & Controls */}
          <div className="space-y-6">
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-sky-500 to-pink-500 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
              <div className="relative flex items-center bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 pl-6 shadow-2xl">
                <Search className="w-5 h-5 text-slate-500 mr-3" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything..."
                  className="bg-transparent border-none text-white placeholder:text-slate-500 focus-visible:ring-0 text-lg h-12 flex-1"
                />
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl px-6 h-12 ml-2 transition-all active:scale-95"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
                </Button>
              </div>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-4 px-2">
              <div className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 transition-colors">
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
                      <DialogTitle className="text-white">Developer API</DialogTitle>
                    </DialogHeader>
                    <ApiDocs />
                  </DialogContent>
                </Dialog>
                {response?.meta?.took !== undefined && (
                  <span className="text-xs font-mono text-slate-500">
                    {response.meta.took}ms
                  </span>
                )}
              </div>
            </div>
          </div>
          {/* Content Area */}
          <div className="min-h-[400px]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
                <Loader2 className="w-10 h-10 animate-spin text-sky-400" />
                <p className="text-sm font-mono tracking-widest text-sky-400/80 uppercase">Tracing signal...</p>
              </div>
            ) : response ? (
              <div className="animate-in fade-in duration-500 slide-in-from-bottom-4">
                {isDevMode ? (
                  <JsonViewer data={response} />
                ) : (
                  <SearchResults results={response.data?.results || []} />
                )}
              </div>
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-4 opacity-40 grayscale group">
                <div className="p-6 rounded-full border border-dashed border-white/20 group-hover:border-sky-500/50 transition-colors">
                  <Info className="w-12 h-12 text-slate-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Enter a query above to explore</p>
                  <p className="text-sm">Try "Cloudflare Workers" or "Quantum Physics"</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className="py-12 border-t border-white/5 text-center text-slate-600">
        <div className="flex justify-center items-center gap-4 mb-4">
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="text-xs tracking-widest uppercase font-mono">End of signal</span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
        </div>
        <p className="text-xs">Spectre Search Proxy • Powered by Cloudflare & Brave</p>
      </footer>
      <Toaster position="bottom-right" theme="dark" richColors />
    </div>
  );
}