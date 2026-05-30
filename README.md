# PipelineFlow

Open-source, lightweight ML experiment tracking and pipeline registry for ML and platform engineers. Track training runs, compare metrics, visualize pipeline DAGs, and register model artifacts.

## Repository

| Path | Description |
| --- | --- |
| [`backend/`](backend/README.md) | Express API, MongoDB persistence, real-time ingestion |
| [`frontend/`](frontend/README.md) | React dashboard for runs, metrics, and pipelines |
| [`docs/PRD.md`](docs/PRD.md) | Product requirements and architecture |

## Tech Stack

- **Client SDK** — Python (planned)
- **Backend** — Node.js, Express, Mongoose, MongoDB
- **Frontend** — React, TypeScript, Vite
- **Realtime** — Socket.io (planned)
- **Artifacts** — S3 / GCS via pre-signed URLs (planned)
