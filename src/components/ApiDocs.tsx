import React from 'react';
import { Terminal, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export function ApiDocs() {
  const [copied, setCopied] = React.useState(false);
  const host = window.location.host;
  const curlCommand = `curl "https://${host}/api/search?q=cloudflare+workers&count=5"`;
  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    toast.success('Command copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">API Documentation</h2>
        <p className="text-muted-foreground">
          Spectre Search exposes a simple REST API for programmatic access to search results.
        </p>
      </div>
      <div className="bg-slate-950/50 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Terminal className="w-4 h-4" />
            <span>Bash</span>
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">Endpoints</h3>
          <div className="space-y-4">
            <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 text-[10px] font-bold bg-sky-500/20 text-sky-400 rounded">GET</span>
                <span className="text-sm font-mono font-bold">/api/search</span>
              </div>
              <p className="text-xs text-muted-foreground">Fetch search results from Brave Search API.</p>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">Parameters</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between border-b border-white/5 pb-2">
              <code className="text-pink-400">q</code>
              <span className="text-muted-foreground">Search query (required)</span>
            </li>
            <li className="flex justify-between border-b border-white/5 pb-2">
              <code className="text-pink-400">count</code>
              <span className="text-muted-foreground">Results limit (default: 10)</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}