# PipelineFlow Frontend

Single-page application for **PipelineFlow**, an open-source ML experiment tracking and pipeline registry. The dashboard will display live training metrics, multi-run comparisons, and interactive pipeline DAGs by talking to the Express API and Socket.io streams from the backend.

## Tech Stack

| Category | Technology |
| --- | --- |
| UI library | [React](https://react.dev/) 19 |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Build tool | [Vite](https://vite.dev/) 8 |
| Linting | [ESLint](https://eslint.org/) 10 + TypeScript ESLint |

Planned: REST client for runs and pipelines, Socket.io client with throttled chart updates, and libraries for time-series charts and DAG graphs.

## File Structure

```
frontend/
├── src/
│   ├── app/             # Providers, router, layout
│   ├── components/      # Shared UI components
│   ├── features/        # Domain UI (runs, pipelines, live metrics)
│   ├── hooks/           # Shared React hooks
│   ├── services/        # API and WebSocket clients
│   ├── types/           # Shared TypeScript types
│   ├── public/          # Static assets (favicon, icons)
│   ├── assets/          # Bundled images and logos
│   ├── main.tsx         # React entry point
│   ├── App.tsx          # Root component
│   ├── App.css
│   ├── index.css        # Global styles
│   └── index.html       # HTML entry
├── vite.config.ts
├── eslint.config.js
├── tsconfig.json
├── tsconfig.app.json
└── tsconfig.node.json
```

Application code lives under `src/` using a feature-based layout. Domain folders are in place for incremental implementation.

## Scripts

```bash
npm install
npm run dev      # Dev server with HMR
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # ESLint
```

## Environment

Optional `.env` in this directory for local settings (for example API base URL). Do not commit secrets.
