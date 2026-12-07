# Spot

One repository, two deployable applications. npm workspaces share a lockfile and the [Vite+](https://viteplus.dev) toolchain (Vite, Vitest, Oxlint, Oxfmt, and the `vp` task runner); the frontend and backend have separate code, builds, and runtimes.

## Structure

```text
frontend/                 React Router + React + Tailwind (SPA)
  app/routes.ts           Route table: maps URLs to route modules
  app/routes/             Route modules (home.tsx, example.tsx)
  app/components/ui/      shadcn/ui components (add more with `npx shadcn add <name>`)
  app/components/         App-specific components (site header, ButtonLink)
  app/lib/                API fetch helper and the shared TanStack Query client
  app/app.css             Tailwind theme: shadcn tokens for light and dark mode
  components.json         shadcn configuration
  public/                 Static files
  nginx.conf.template     SPA fallback and /api reverse proxy
backend/                  NestJS API monolith
  src/main.ts             Bootstrap: reads validated config, listens, handles shutdown
  src/configure-app.ts    App setup shared by main.ts and tests (global /api prefix)
  src/app.module.ts       Root module: configuration and feature modules
  src/config/             Environment schema (PORT, HOST), validated at startup
  src/home/               Feature module for GET /api
  src/health/             Feature module for GET /api/health (Terminus)
  test/                   End-to-end tests through a real HTTP server
  vite.config.ts          Bundles src/main.ts into dist/ with vp pack
Dockerfile                Production images: frontend (Nginx) and backend (Node.js) targets
compose.yaml              Both services for local production testing
tsconfig.base.json        Shared TypeScript compiler options
vite.config.ts            Shared Vite+ formatting, linting, type checking, and test configuration
.node-version             Node.js version for vp and other version managers
package-lock.json         Shared npm dependency lockfile
```

Keep business logic and persistence in backend/ as the application grows. The frontend must not import backend implementation files or contain secrets. This is not a microservices setup: the backend is one application.

## Development

Requires the [Vite+ CLI](https://viteplus.dev/guide/global-cli) (`vp`), which manages Node.js and npm for the project:

```bash
curl -fsSL https://vite.plus | bash   # macOS / Linux
irm https://vite.plus/ps1 | iex       # Windows PowerShell
```

`vp` selects the Node.js version in `.node-version` and the npm version declared in `package.json`.

```bash
vp install
vp run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001/api/health
- Proxied API: http://localhost:5173/api/health

Run only one app with `vp run dev:frontend` or `vp run dev:backend`.
At the repository root, use `vp run dev` and `vp run build`, not the built-in `vp dev` and `vp build`: the root scripts orchestrate both workspaces. `vp run dev` runs them in parallel; Ctrl+C stops both, but a crash in one leaves the other running.
Use `vp install --frozen-lockfile` after pulling lockfile changes, and `vp install <package>` (with `-F <workspace>` for a workspace) to add dependencies. Commit the updated `package-lock.json`.

Frontend code should use relative requests such as `fetch("/api/health")` in React Router `clientLoader` / `clientAction` functions. Vite proxies /api to the backend in development and preview; Nginx does this in the supplied production image. Browser requests stay same-origin, so no permissive CORS configuration is needed.

### Adding a frontend route

`frontend/app/routes/example.tsx` is a complete example: it loads data from the API, validates it, renders it, and shows an error message when the API is unavailable.

1. Create a route module in `frontend/app/routes/`, for example `rooms.tsx`. Export a default component, and optionally `meta`, `clientLoader`, and `ErrorBoundary`.
2. Register it in `frontend/app/routes.ts`: `route("rooms", "routes/rooms.tsx")`.
3. Link to it with `<Link to="/rooms">` from `react-router`.

React Router generates the module's types (`./+types/rooms`) while `vp run dev` is running, and `vp run verify` regenerates them. API data goes through TanStack Query: declare a `queryOptions` whose `queryFn` calls `fetchApi("/api/...", schema, signal)` from `~/lib/api` (it parses the JSON with the zod schema), prefetch it in `clientLoader` with `queryClient.ensureQueryData`, and read it in the component with `useSuspenseQuery`. Use `ButtonLink` from `~/components/button-link` for links styled as buttons.

### Adding a backend feature

The backend follows NestJS conventions; `backend/src/home/` is the smallest complete feature.

1. Create a folder per feature with `<feature>.module.ts`, `<feature>.controller.ts`, and `<feature>.service.ts`.
2. The controller maps HTTP to methods (`@Controller("rooms")` serves `/api/rooms`) and delegates the work to the service, which it receives through its constructor.
3. Import the module in `src/app.module.ts`.
4. Cover the route in `backend/test/app.e2e-spec.ts` and run `vp test`.

Import other backend files with their `.ts` extension, and import injected classes as values (`import { RoomsService }`, not `import type`): Nest reads constructor types at runtime to inject dependencies.

### Configuration

| Variable    | Used by                       | Default                                                      |
| ----------- | ----------------------------- | ------------------------------------------------------------ |
| PORT        | Backend                       | 3001                                                         |
| HOST        | Backend                       | 0.0.0.0                                                      |
| BACKEND_URL | Frontend dev/preview or Nginx | http://127.0.0.1:3001 locally; http://backend:3001 in Docker |

Set `FRONTEND_PORT` to override the frontend development port (default 5173) if it is already in use.

Set variables in the process environment, for example:

```bash
PORT=4001 vp run dev:backend
BACKEND_URL=http://127.0.0.1:4001 vp run dev:frontend
```

BACKEND_URL must be an HTTP(S) origin with no path or trailing slash. It is server-side proxy configuration, not a browser-exposed secret. The backend does not automatically load .env files.

## Verification and builds

```bash
vp run verify  # Generate route types, then format, lint, and type checks
vp test        # API tests through a real HTTP server
vp run build   # frontend/build/client and backend/dist
vp check --fix # Apply formatting and lint fixes
```

After a build, run the API with `vp run @spot/backend#start` and preview the frontend with `vp run @spot/frontend#preview` (http://localhost:4173). Preview is for local verification, not production hosting.

## Deployment

The root Dockerfile builds both images from the repository root, selected by target:

```bash
docker build --target frontend -t spot-frontend .
docker build --target backend -t spot-backend .
# Or build and run both locally:
docker compose up --build
```

Compose exposes the frontend at http://localhost:8080 and API at http://localhost:3001. Its frontend proxies /api to the backend over the internal Docker network.

For separate hosting:

- **Backend:** deploy the backend image (port 3001, configurable via PORT), or build backend/dist/main.js and run it with Node 24+ next to the backend's production dependencies (`npm ci --omit=dev --workspace @spot/backend`). Health check: GET /api/health.
- **Frontend:** deploy the frontend image (port 80) and set BACKEND_URL to the reachable backend origin. Alternatively, upload frontend/build/client to a static host; configure an /api/* reverse proxy to the backend **before** the SPA fallback to index.html.
- Terminate HTTPS at your hosting platform / ingress. Do not expose secrets with VITE_ variables.

The original template's runtime SSR is intentionally disabled: the UI is now independently hosted as a static SPA, while runtime server logic belongs in backend/. Do not add server loaders/actions to frontend routes; use clientLoader/clientAction to call the API instead. There is no application database or authentication configured yet.
