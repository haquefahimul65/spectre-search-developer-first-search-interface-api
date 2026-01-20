import type { DemoItem, SearchResult } from './types';
export const MOCK_ITEMS: DemoItem[] = [
  { id: '1', name: 'Demo Item A', value: 42 },
  { id: '2', name: 'Demo Item B', value: 73 }
];
export const MOCK_SEARCH_RESULTS: SearchResult[] = [
  {
    title: "Cloudflare Workers Documentation",
    url: "https://developers.cloudflare.com/workers/",
    description: "Cloudflare Workers provides a serverless execution environment that allows you to create entirely new applications or augment existing ones.",
  },
  {
    title: "Brave Search API - Developer Portal",
    url: "https://api.search.brave.com/app/documentation",
    description: "Get started with the Brave Search API. High-quality results with complete privacy and no tracking for your search applications.",
  },
  {
    title: "Spectre Search - Developer First Proxy",
    url: "https://spectre.dev",
    description: "A high-performance, dark-themed search engine interface and API proxy built on Cloudflare Workers for developers.",
  },
  {
    title: "React TypeScript CheatSheet",
    url: "https://react-typescript-cheatsheet.netlify.app/",
    description: "Comprehensive guide for using React with TypeScript, covering basic props, hooks, and advanced patterns.",
  },
  {
    title: "Hono - Ultrafast web framework for the Edges",
    url: "https://hono.dev/",
    description: "Hono is a small, simple, and ultrafast web framework for the Cloudflare Workers, Fastly Compute, Bun, and Deno.",
  },
  {
    title: "Tailwind CSS v3 Documentation",
    url: "https://tailwindcss.com/docs",
    description: "Rapidly build modern websites without ever leaving your HTML. A utility-first CSS framework packed with classes.",
  },
  {
    title: "Radix UI Primitives",
    url: "https://www.radix-ui.com/primitives",
    description: "An open-source UI component library for building high-quality, accessible design systems and web apps.",
  },
  {
    title: "Framer Motion - Production-Ready Motion Library",
    url: "https://www.framer.com/motion/",
    description: "A production-ready motion library for React. Utilize the power of CSS animations with the simplicity of React.",
  },
  {
    title: "Lucide - Beautiful & consistent icons",
    url: "https://lucide.dev/",
    description: "Community run project, forking the original Feather Icons. Over 1000+ icons available for free.",
  },
  {
    title: "Durable Objects - Cloudflare Workers",
    url: "https://developers.cloudflare.com/workers/runtime-apis/durable-objects/",
    description: "Durable Objects provide low-latency state and coordination for your serverless applications on the Cloudflare network.",
  }
];