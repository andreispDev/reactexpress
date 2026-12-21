# ReactExpress

A TypeScript monorepo with a React web app and an Express API that share their request and response schemas.

| Path              | What it is                                              |
| ----------------- | ------------------------------------------------------- |
| `apps/web`        | React 19 + Vite, React Router, TanStack Query           |
| `apps/api`        | Express 5 REST API (`/api/v1`) with health checks       |
| `packages/shared` | Zod schemas and types used by both apps (`@app/shared`) |

Tooling: pnpm workspaces, Turborepo, TypeScript (strict), ESLint, Prettier, Vitest, Docker, GitHub Actions.

## Getting started

Requires Node 24 and pnpm 12.

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm dev
```

- Web: http://localhost:5173 (Vite proxies `/api` to the API)
- API: http://localhost:4000

## Scripts

Run from the repo root; Turborepo runs them in every package in dependency order and caches the results.

| Command          | Does                                       |
| ---------------- | ------------------------------------------ |
| `pnpm dev`       | Starts the shared watcher, API and web app |
| `pnpm build`     | Builds every package                       |
| `pnpm test`      | Runs all tests                             |
| `pnpm lint`      | ESLint                                     |
| `pnpm typecheck` | TypeScript                                 |
| `pnpm format`    | Prettier                                   |
| `pnpm check`     | Format check, lint, typecheck and test     |

Run one package with a filter, e.g. `pnpm --filter @app/api test`.

## API

| Method | Path                | Notes                    |
| ------ | ------------------- | ------------------------ |
| GET    | `/health/live`      | Liveness probe           |
| GET    | `/health/ready`     | Readiness probe          |
| GET    | `/api/v1/todos`     | List todos               |
| POST   | `/api/v1/todos`     | `{ "title": string }`    |
| GET    | `/api/v1/todos/:id` |                          |
| PATCH  | `/api/v1/todos/:id` | `{ title?, completed? }` |
| DELETE | `/api/v1/todos/:id` | 204 on success           |

Errors always look like `{ "error": { "code", "message", "requestId", "details?" } }`.

What the API does for production:

- Validates environment variables at startup and exits if any are wrong (`src/config/env.ts`)
- Structured JSON logs with pino, a request id per request (`x-request-id`, reused from upstream when valid), and redacted auth headers
- Helmet security headers, CORS allow-list, rate limiting, gzip, 100 KB body limit
- Validates input with the shared Zod schemas; one error handler returns a consistent error shape and hides internals on 500s
- Graceful shutdown on `SIGTERM`/`SIGINT`, keep-alive tuned for load balancers
- Storage sits behind a `TodoRepository` interface. The included one is in memory, so data resets on restart; add a database-backed implementation and pass it to `createApp()`.

## Docker

```sh
docker compose up --build
```

Opens on http://localhost:8080. nginx serves the web build and proxies `/api` to the API container, so the browser talks to one origin. Both images run as non-root users and have health checks. The API image holds only production dependencies (`pnpm deploy --prod`).

## Configuration

API (`apps/api/.env.example`): `NODE_ENV`, `PORT`, `LOG_LEVEL`, `CORS_ORIGINS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `TRUST_PROXY`.

Web (`apps/web/.env.example`): `VITE_API_URL`, set at build time. Leave it empty to call the API on the same origin.

## Adding a package

Create `packages/<name>` with a `package.json` named `@app/<name>` and `build`, `lint`, `typecheck` and `test` scripts, then depend on it with `"@app/<name>": "workspace:*"`.
