import React from 'react';
import { Terminal, Copy, Check, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
export function ApiDocs() {
  const [copied, setCopied] = React.useState(false);
  const host = window.location.host;
  const curlCommand = `curl "https://${host}/api/search?q=cloudflare+workers&count=50&offset=0"`;
  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    toast.success('Command copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="space-y-6 animate-fade-in py-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-foreground">Scraping Engine API</h2>
          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">v2.0 Stable</Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          Programmatic access to the Spectre scraping engine. No API keys required. Distributed caching enabled (5-min TTL).
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
          <ShieldCheck className="w-5 h-5 text-sky-400 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold">Anti-Bot Built-in</h4>
            <p className="text-xs text-muted-foreground">Rotated User-Agents and header masking handled server-side.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
          <Zap className="w-5 h-5 text-amber-400 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold">Edge Caching</h4>
            <p className="text-xs text-muted-foreground">Durable Object caching ensures sub-100ms response for repeat queries.</p>
          </div>
        </div>
      </div>
      <div className="bg-slate-950/50 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Terminal className="w-4 h-4" />
            <span>Request Example</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyToClipboard}
            className="h-8 px-2 hover:bg-white/10"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
        <div className="p-4 overflow-x-auto">
          <code className="text-sm font-mono text-sky-300 whitespace-nowrap">
            {curlCommand}
          </code>
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Query Parameters</h3>
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-4 text-xs font-mono py-2 border-b border-white/5 text-muted-foreground">
            <span>PARAMETER</span>
            <span>TYPE</span>
            <span>DESCRIPTION</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm py-2 border-b border-white/5">
            <code className="text-pink-400">q</code>
            <span className="text-slate-400">string</span>
            <span className="text-slate-300">The search query (URL encoded)</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm py-2 border-b border-white/5">
            <code className="text-pink-400">count</code>
            <span className="text-slate-400">number</span>
            <span className="text-slate-300">Results limit (1-200). Default: 10</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm py-2 border-b border-white/5">
            <code className="text-pink-400">offset</code>
            <span className="text-slate-400">number</span>
            <span className="text-slate-300">Pagination offset for deep scraping.</span>
          </div>
        </div>
      </div>
      <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10">
        <p className="text-xs text-sky-400 leading-relaxed">
          <strong>Note:</strong> High count requests (e.g. 100+) may take 2-4 seconds as the engine sequentially scrapes multiple pages with safety delays to avoid detection.
        </p>
      </div>
    </div>
  );
}