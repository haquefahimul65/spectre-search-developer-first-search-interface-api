import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
interface JsonViewerProps {
  data: any;
}
export function JsonViewer({ data }: JsonViewerProps) {
  // Simple syntax highlighting for JSON
  const formatJson = (obj: any) => {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'text-sky-300'; // Default: string
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'text-pink-400'; // Key
          } else {
            cls = 'text-emerald-400'; // String value
          }
        } else if (/true|false/.test(match)) {
          cls = 'text-amber-400'; // Boolean
        } else if (/null/.test(match)) {
          cls = 'text-slate-400'; // Null
        } else {
          cls = 'text-indigo-300'; // Number
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  };
  return (
    <ScrollArea className="h-[600px] w-full rounded-xl border border-white/10 bg-black/40 backdrop-blur-md p-6 font-mono text-sm leading-relaxed">
      <pre 
        className="whitespace-pre-wrap break-all"
        dangerouslySetInnerHTML={{ __html: formatJson(data) }} 
      />
    </ScrollArea>
  );
}