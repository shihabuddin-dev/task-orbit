# TaskOrbit

Plan. Collaborate. Deliver.

TaskOrbit is a modern project & task collaboration SaaS scaffolded for enterprise-grade production use.

## Tech Stack
- Next.js 16.2.7
- React 19
- TypeScript
- Tailwind CSS v4
- Prisma + PostgreSQL (Neon)
- Better Auth
- UploadThing

## Quick Start
1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. Seed the database:

```bash
# using ts-node (install if needed)
npx ts-node prisma/seed.ts
```

5. Run the dev server:

```bash
npm run dev
```

## Better Auth Setup
Follow Better Auth docs to configure an application. Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in `.env`.

## Prisma
Schema is in `prisma/schema.prisma`. Key models: `User`, `Project`, `Task`, `Comment`, `Attachment`, `Notification`, `ActivityLog`.

## Demo Credentials
- admin@example.com / Password123!
- pm1@example.com / Password123!
- member0@example.com / Password123!

## Next Steps
- Implement Next.js Route Handlers and Server Actions for CRUD flows
- Build frontend pages under `src/app` for auth, dashboard, projects, tasks, analytics
- Integrate UploadThing for attachments
- Implement RBAC using middleware and server-side checks
- Add tests (Vitest + Playwright)

