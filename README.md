# Cabinet Planner Pro

[![Deploy to Cloudflare][![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Memozasse/cabinet-planner-pro-precision-kitchen-calculator)]

A professional cabinet planning application built on Cloudflare Workers. Design, visualize, and manage cabinet layouts with an intuitive drag-and-drop interface, real-time previews, and seamless collaboration features.

## Features

- **Interactive 2D/3D Planning**: Drag-and-drop components for precise cabinet design
- **Real-time Collaboration**: Multi-user editing with live updates
- **Material & Cost Calculator**: Instant quotes and inventory management
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Mode**: Eye-friendly interface with theme persistence
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **Full-stack Architecture**: Cloudflare Workers backend with Hono routing
- **State Management**: Tanstack Query for data fetching and Zustand for client state
- **Error Handling**: Comprehensive error boundaries and logging
- **TypeScript Everywhere**: End-to-end type safety

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide React
- **State & Data**: Tanstack Query, Zustand, React Hook Form, Zod
- **Backend**: Cloudflare Workers, Hono, Durable Objects ready
- **UI Utils**: Framer Motion, @dnd-kit (drag & drop), Recharts
- **Dev Tools**: Bun, ESLint, Wrangler

## Quick Start

1. **Clone & Install**:
   ```bash
   git clone <your-repo-url>
   cd cabinet-planner-pro-fr17cirz6snhcrjkfhdey
   bun install
   ```

2. **Development Server**:
   ```bash
   bun run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (or your configured port).

3. **Build for Production**:
   ```bash
   bun run build
   ```

## Local Development

- **Frontend Hot Reload**: `bun run dev` – Auto-reloads on changes
- **Backend Routes**: API routes available at `/api/*` (CORS enabled)
- **Type Generation**: `bun run cf-typegen` – Updates Worker types
- **Linting**: `bun run lint`
- **Preview**: `bun run preview`

Add custom API routes in `worker/userRoutes.ts`. The core worker (`worker/index.ts`) auto-loads them with error recovery.

Environment variables are handled via Wrangler. For local dev, use `wrangler dev` after setup.

## Deployment

Deploy to Cloudflare Workers in one command:

```bash
bun run deploy
```

### Prerequisites
1. Install [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/):
   ```bash
   bun install -g wrangler
   ```
2. Login to Cloudflare:
   ```bash
   wrangler login
   ```
3. (Optional) Configure project:
   ```bash
   wrangler deploy --dry-run
   ```

Assets are automatically bundled and served via Cloudflare's SPA handling. Custom domain support via `wrangler.toml`.

[![Deploy to Cloudflare][![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Memozasse/cabinet-planner-pro-precision-kitchen-calculator)]

## Project Structure

```
├── src/              # React frontend (Vite)
│   ├── components/   # UI components (shadcn/ui + custom)
│   ├── hooks/        # Custom React hooks
│   ├── lib/          # Utilities & error reporting
│   ├── pages/        # Page components
│   └── main.tsx      # App entry
├── worker/           # Cloudflare Workers backend
│   ├── index.ts      # Core app (DO NOT EDIT)
│   └── userRoutes.ts # Add your API routes here
├── public/           # Static assets
└── wrangler.jsonc    # Worker config
```

## Customization

- **UI Components**: Edit `src/components/` or add shadcn components: `npx shadcn@latest add <component>`
- **Routes**: Frontend – `src/main.tsx` (React Router); Backend – `worker/userRoutes.ts`
- **Theme**: Customize `tailwind.config.js` and `src/index.css`
- **Sidebar**: Use `AppLayout` in `src/components/layout/AppLayout.tsx`
- **Demo Home**: Replace `src/pages/HomePage.tsx`

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

MIT License – see [LICENSE](LICENSE) for details.

## Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [shadcn/ui](https://ui.shadcn.com/)
- File issues here on GitHub

Built with ❤️ for Cloudflare's global edge network.