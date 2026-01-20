import React from 'react';
import { ExternalLink, Clock, User, Globe } from 'lucide-react';
import type { SearchResult } from '@shared/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
interface SearchResultsProps {
  results: SearchResult[];
}
export function SearchResults({ results }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No results found in current scrape.
      </div>
    );
  }
  const getHostname = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname;
    } catch (e) {
      return url.length > 30 ? url.substring(0, 30) + '...' : url;
    }
  };
  return (
    <div className="space-y-4 w-full">
      {results.map((result, idx) => (
        <div
          key={`${result.url}-${idx}`}
          className="animate-slide-up"
          style={{ animationDelay: `${Math.min(idx * 50, 500)}ms` }}
        >
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className={cn(
              "p-5 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm transition-all duration-300",
              "hover:bg-white/[0.05] hover:border-white/10 hover:shadow-glow-lg",
              "active:scale-[0.99]"
            )}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 text-xs text-sky-400 font-mono mb-1">
                    <span className="truncate max-w-[200px] sm:max-w-[300px]">{getHostname(result.url)}</span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    {result.source && (
                      <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-white/10 text-slate-500 font-mono">
                        {result.source}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-xl font-semibold text-foreground group-hover:text-sky-400 transition-colors truncate">
                    {result.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {result.description}
                  </p>
                  <div className="flex items-center gap-4 pt-1">
                    {result.age && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
                        <Clock className="w-3.5 h-3.5" />
                        {result.age}
                      </div>
                    )}
                    {result.profile?.name && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
                        <User className="w-3.5 h-3.5" />
                        {result.profile.name}
                      </div>
                    )}
                  </div>
                </div>
                {result.thumbnail ? (
                  <div className="hidden sm:block w-24 h-24 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-slate-800">
                    <img
                      src={result.thumbnail}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="hidden sm:block w-24 h-24 rounded-lg border border-white/5 bg-white/[0.02] items-center justify-center flex shrink-0">
                    <Globe className="w-6 h-6 text-slate-700" />
                  </div>
                )}
              </div>
            </div>
          </a>
        </div>
      ))}
    </div>
  );
}