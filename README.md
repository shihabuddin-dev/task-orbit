# TaskOrbit

TaskOrbit is a full-stack project and task collaboration system built with Next.js, Prisma, and TypeScript.

## Features
- Email + password authentication with secure session cookies
- Role-based access control: Admin, Project Manager, Team Member
- Project creation, update, deletion, and dashboard summary
- Task creation, status tracking, priority management, and project linkage
- Activity log for recent project and task actions
- Demo credentials for instant access
- Responsive UI built with Tailwind CSS

## Tech Stack
- Next.js 16.2.7
- React 19
- TypeScript
- Tailwind CSS v4
- Prisma + PostgreSQL

## Getting Started
1. Copy `.env.example` to `.env` and update values.
2. Install dependencies:

```bash
pnpm install
```

3. Merge Prisma model files and generate Prisma client:

```bash
pnpm prisma:generate
```

4. Run database migrations:

```bash
pnpm prisma:migrate
```

5. Seed the database:

```bash
pnpm exec ts-node prisma/seed.ts
```

6. Start the development server:

```bash
pnpm dev
```

## Environment Variables
- `DATABASE_URL` — database connection string
- `AUTH_SECRET` — application session signing secret
- `NEXT_PUBLIC_APP_URL` — site URL

## Demo Credentials
- Admin: `admin@example.com` / `Password123!`
- Project Manager: `pm1@example.com` / `Password123!`
- Team Member: `member0@example.com` / `Password123!`

## Database Schema
The Prisma schema is assembled from modular files under `prisma/schema/` and merged into `prisma/schema.prisma` with `prisma/merge-schemas.js`.

## Notes
- The app uses a built-in cookie-based auth layer instead of external auth providers.
- The dashboard, projects page, and tasks page are implemented in `src/app/`.
- Seeded users are created with a hashed password so login works immediately.

