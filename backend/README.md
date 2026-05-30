# PipelineFlow Backend

HTTP API and ingestion layer for **PipelineFlow**, an open-source ML experiment tracking and pipeline registry. The server accepts telemetry from the Python client SDK, stores runs and pipeline DAGs in MongoDB, coordinates artifact uploads via pre-signed object storage URLs, and pushes live metric updates to connected clients.

Built as a **modular monolith**: one Node process, domain modules under `src/modules/`, and shared infrastructure for config, database, and cross-cutting concerns.

## Tech Stack

| Category | Technology |
| --- | --- |
| Runtime | [Node.js](https://nodejs.org/) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| HTTP framework | [Express](https://expressjs.com/) 5 |
| ODM | [Mongoose](https://mongoosejs.com/) 9 (MongoDB) |
| Configuration | [dotenv](https://github.com/motdotla/dotenv) |
| CORS | [cors](https://github.com/expressjs/cors) |
| Dev runner | [tsx](https://github.com/privatenumber/tsx) |

Planned: Socket.io for real-time metrics, S3/GCS for artifact handoff, and request validation for polymorphic tracking payloads.

## File Structure

```
backend/
├── src/
│   ├── app.ts           # Express app (middleware, routes)
│   ├── server.ts        # HTTP server entry
│   ├── config/          # Environment and app configuration
│   ├── infra/           # Database, object storage, external clients
│   ├── shared/          # Errors, validation, shared utilities
│   └── modules/         # Domain modules
│       ├── runs/        # Metrics ingestion, run queries
│       ├── pipelines/   # DAG topology and stage status
│       ├── artifacts/   # Pre-signed URLs and metadata
│       └── realtime/    # Socket.io and metric batching
├── package.json
└── tsconfig.json
```

Each module will typically follow this layout as it is implemented:

```
src/modules/<domain>/
├── <domain>.routes.ts
├── <domain>.controller.ts
├── <domain>.service.ts
├── <domain>.repository.ts
└── <domain>.model.ts
```

## Scripts

```bash
npm install
npm test    # Placeholder until tests are added
```

Run locally with:

```bash
npx tsx src/server.ts
```

## Environment

Create a `.env` file in this directory (not committed). Common variables:

| Variable | Description |
| --- | --- |
| `PORT` | HTTP listen port |
| `MONGODB_URI` | MongoDB connection string |
