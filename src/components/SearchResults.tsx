import React from 'react';
import { ExternalLink, Clock, User } from 'lucide-react';
import type { SearchResult } from '@shared/types';
import { cn } from '@/lib/utils';
interface SearchResultsProps {
  results: SearchResult[];
}
export function SearchResults({ results }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No results found. Try a different search term.
      </div>
    );
  }
  return (
    <div className="space-y-4 w-full animate-slide-up">
      {results.map((result, idx) => (
        <a
          key={`${result.url}-${idx}`}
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
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 text-xs text-sky-400 font-mono mb-1 truncate max-w-full">
                  {result.url}
                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-xl font-semibold text-foreground group-hover:text-sky-400 transition-colors">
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
                  {result.profile && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
                      <User className="w-3.5 h-3.5" />
                      {result.profile.name}
                    </div>
                  )}
                </div>
              </div>
              {result.thumbnail && (
                <div className="hidden sm:block w-24 h-24 rounded-lg overflow-hidden border border-white/10 shrink-0">
                  <img src={result.thumbnail} alt="" className="w-full h-full object-cover" loading="lazy" />
                </div>
              )}
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}