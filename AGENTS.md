# SPOT

The Vite+ CLI (`vp`) drives this npm workspaces monorepo; its docs are in `node_modules/vite-plus/docs`. At the root, `vp run dev` and `vp run build` run the workspace scripts; the built-in `vp dev` and `vp build` do not.

Done means `vp run verify`, `vp test`, and `vp run build` pass.

## Preferences

- User-facing text is French. Code, comments, developer docs, and commit messages are English.
- Commits follow Conventional Commits.
- Comment only what the code cannot say.
- Each new or changed API route gets an e2e test for its success and main error cases; business rules get unit tests.

## Backend

- The `nestjs` skills assume a `nest new` scaffold. Here relative imports end in `.ts`, `vp pack` builds, and the Nest CLI is not installed.
- Validate input with zod through `@Body({ schema })`, not class-validator. Leave `@nestjs/observe` out.

## Frontend

- Add shadcn components with `npx shadcn add <name>` from `frontend/` instead of writing them by hand.
- Use `ButtonLink` for links styled as buttons: Base UI's `Button` with `render={<Link />}` is announced as a button.
