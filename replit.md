# Luxury Realty Hub

A full-stack luxury real estate platform for property listings, inquiries, and admin management.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/omkar-re run dev` — run the frontend (port 22717)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-set after `createDatabase()`)
- Required env: `SESSION_SECRET` — JWT signing secret (already set)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + TailwindCSS + shadcn/ui + Wouter routing
- API: Express 5 + JWT auth + Multer file uploads
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema (properties, inquiries, admins tables)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth middleware
- `artifacts/omkar-re/src/pages/` — frontend pages (public + admin)
- `artifacts/api-server/uploads/` — locally uploaded property images

## Architecture decisions

- JWT-based auth for admin panel (7-day expiry, stored in localStorage)
- Image uploads stored locally on disk under `artifacts/api-server/uploads/` and served at `/api/uploads/`
- OpenAPI-first: all API types generated from `openapi.yaml` via Orval — don't hand-write types
- Wouter used instead of React Router for lighter bundle

## Product

- **Public site**: Browse property listings with filters (city, type, BHK, price range), property detail pages, contact/inquiry form
- **Admin panel** (`/admin/login`): Manage properties (CRUD), view/manage inquiries, upload images, dashboard analytics
- **Default admin**: `admin@luxuryrealty.com` / `password` (change in production)

## User preferences

- Migrated from zip file: Luxury-Realty-Hub_1779432415669.zip

## Gotchas

- Always run codegen after changing `openapi.yaml`: `pnpm --filter @workspace/api-spec run codegen`
- Always run `pnpm --filter @workspace/db run push` after schema changes
- The admin password in seed data uses bcrypt — default is `password`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
