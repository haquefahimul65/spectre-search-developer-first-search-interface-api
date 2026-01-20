import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
interface JsonViewerProps {
  data: any;
}
export function JsonViewer({ data }: JsonViewerProps) {
  // Escapes HTML to prevent XSS from scraped data
  const escapeHtml = (str: string) => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };
  const formatJson = (obj: any) => {
    const json = JSON.stringify(obj, null, 2);
    // Escape the whole JSON string first for security
    const safeJson = escapeHtml(json);
    return safeJson.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'text-sky-400'; // Default: string
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'text-pink-400'; // Key
          } else {
            cls = 'text-emerald-400'; // String value
          }
        } else if (/true|false/.test(match)) {
          cls = 'text-amber-500'; // Boolean
        } else if (/null/.test(match)) {
          cls = 'text-slate-500'; // Null
        } else {
          cls = 'text-indigo-400'; // Number
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  };
  return (
    <div className="relative group">
      <div className="absolute -inset-1 bg-gradient-to-r from-sky-500/10 to-pink-500/10 rounded-xl blur-lg transition group-hover:opacity-100 opacity-50"></div>
      <ScrollArea className="relative h-[650px] w-full rounded-xl border border-white/10 bg-black/60 backdrop-blur-xl p-6 font-mono text-xs sm:text-sm leading-relaxed overflow-hidden">
        <pre
          className="whitespace-pre-wrap break-all pr-4"
          dangerouslySetInnerHTML={{ __html: formatJson(data) }}
        />
      </ScrollArea>
    </div>
  );
}