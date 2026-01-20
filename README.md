# Cloudflare Workers React Starter

[![[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/haquefahimul65/spectre-search-developer-first-search-interface-api)]](https://deploy.workers.cloudflare.com/)

A production-ready full-stack starter template for Cloudflare Workers with a modern React frontend. Features Durable Objects for persistent state, Hono for API routing, Shadcn/UI components, Tailwind CSS, and TanStack Query for data fetching.

## Features

- **Full-Stack Architecture**: Cloudflare Workers backend with React + Vite frontend
- **Durable Objects**: Built-in global state management (counter, demo items CRUD)
- **Modern UI**: Shadcn/UI components, Tailwind CSS, dark mode support
- **Type-Safe**: Full TypeScript support across frontend and backend
- **API Routes**: Pre-configured Hono app with CORS, logging, and error handling
- **Data Fetching**: TanStack Query integration
- **Development Tools**: Hot reload, error reporting, theme toggle
- **Deployment Ready**: One-command deploy to Cloudflare Workers/Pages

## Tech Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS
- **UI**: Shadcn/UI, Lucide React icons, Framer Motion
- **State/Data**: TanStack Query, Zustand, Immer
- **Utilities**: clsx, tailwind-merge, react-hook-form, Zod
- **Build Tools**: Bun, Wrangler, ESLint

## Quick Start

1. **Prerequisites**:
   - [Bun](https://bun.sh/) installed
   - [Cloudflare CLI (Wrangler)](https://developers.cloudflare.com/workers/wrangler/install/) installed and authenticated (`wrangler login`)

2. **Clone & Install**:
   ```bash
   git clone <your-repo-url>
   cd <project-name>
   bun install
   ```

3. **Generate Types** (for Worker bindings):
   ```bash
   bun run cf-typegen
   ```

4. **Development**:
   ```bash
   bun run dev
   ```
   - Frontend: http://localhost:3000 (or `$PORT`)
   - Backend API: http://localhost:8787/api/*

## Development

- **Frontend**: Edit `src/` files. Hot reload enabled.
- **Backend Routes**: Add endpoints in `worker/userRoutes.ts` (do not modify `worker/index.ts`).
- **Durable Objects**: Extend `worker/durableObject.ts` methods and bind in `userRoutes.ts`.
- **Shared Types**: Use `shared/types.ts` and `shared/mock-data.ts` for type safety.
- **UI Components**: Shadcn/UI pre-installed in `src/components/ui/`. Add new via `npx shadcn-ui@latest add <component>`.
- **Linting**:
  ```bash
  bun run lint
  ```
- **Preview Build**:
  ```bash
  bun run preview
  ```

Example API Usage (from frontend):
```tsx
// Fetch demo items
const { data } = useQuery({
  queryKey: ['demo'],
  queryFn: () => api.get('/api/demo').json(),
});
```

## Project Structure

```
├── shared/          # Shared types & mock data
├── src/             # React frontend (Vite)
│   ├── components/  # UI components & layouts
│   ├── hooks/       # Custom React hooks
│   ├── lib/         # Utilities & error reporting
│   └── pages/       # Page components
├── worker/          # Cloudflare Workers backend
│   ├── durableObject.ts
│   ├── index.ts     # Main fetch handler
│   └── userRoutes.ts # Custom API routes
├── public/          # Static assets
└── ...              # Config files (tsconfig, tailwind, wrangler)
```

## Deployment

Deploy to Cloudflare Workers with assets (frontend SPA):

```bash
bun run deploy
```

This builds the frontend, bundles the Worker, and deploys via Wrangler.

**Custom Domain**: Update `wrangler.jsonc` with your settings and run `wrangler deploy`.

[![[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/haquefahimul65/spectre-search-developer-first-search-interface-api)]](https://deploy.workers.cloudflare.com/)

## Environment Variables

Defined in `wrangler.jsonc`. Access via `env` in Worker fetch handler.

## Troubleshooting

- **Types Missing**: Run `bun run cf-typegen`
- **CORS Issues**: Pre-configured for `/api/*`
- **Durable Objects**: Ensure migrations in `wrangler.jsonc`
- **Bun Issues**: `rm -rf node_modules/.vite` and `bun install`

## Contributing

1. Fork the repo
2. Create a feature branch
3. Commit changes
4. Open a PR

## License

MIT License. See [LICENSE](LICENSE) for details.