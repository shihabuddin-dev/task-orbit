# TaskOrbit - Quick Start Guide

## 🚀 Project Status: FULLY OPERATIONAL

Your full-stack project management application is ready to use!

## 📊 Quick Stats

- **Framework**: Next.js 16.2.7 + React 19.2.4
- **Database**: PostgreSQL (Neon Cloud)
- **Auth**: Secure cookie-based sessions
- **Users**: 1 Admin + 2 PMs + 5 Team Members
- **Projects**: 5 projects with 25 tasks
- **Status**: ✅ Development server running

## 🔐 Demo Credentials

```
Email: admin@example.com
Password: Password123!
```

## 📱 Application Access

1. **Start the dev server** (if not already running):
   ```bash
   pnpm dev
   ```

2. **Open in browser**:
   - http://localhost:3000 (Landing page)
   - http://localhost:3000/login (Login)
   - http://localhost:3000/signup (Create account)
   - http://localhost:3000/dashboard (Admin dashboard)
   - http://localhost:3000/projects (Projects list)
   - http://localhost:3000/tasks (Tasks list)

## 🎯 Features Implemented

### ✅ Authentication
- Email/Password signup and login
- Secure session management with httpOnly cookies
- Role-based access control (ADMIN/PROJECT_MANAGER/TEAM_MEMBER)
- Password hashing with scryptSync

### ✅ Project Management
- Create projects with descriptions and deadlines
- Assign project members with roles
- View all projects with ownership info
- Full CRUD operations with activity logging

### ✅ Task Management
- Create tasks within projects
- Assign tasks to team members
- Set priorities (HIGH/MEDIUM/LOW)
- Track status (TODO/IN_PROGRESS/COMPLETED)
- Prevent reassignment of completed tasks
- Automatic duplicate task prevention

### ✅ Activity Tracking
- Log all project and task operations
- Display recent activity on dashboard
- Track actor, action, and timestamps

### ✅ Dashboard Analytics
- Total projects count
- Total tasks count
- Completed tasks count
- Pending tasks count
- Overdue tasks count
- Recent projects list
- Recent activity feed

### ✅ Database Models
- User (11 fields including roles and auth)
- Project (with owner and members)
- Task (with assignee and priority)
- ProjectMember (role-based membership)
- Comment (on tasks)
- Attachment (file references)
- Session (user sessions)
- ActivityLog (operation history)
- Notification, Account, VerificationToken (for future use)

## 💾 Database Info

- **Provider**: PostgreSQL
- **Host**: Neon (Cloud)
- **Seeded Data**:
  - 8 demo users with hashed passwords
  - 5 projects with 5 tasks each
  - Project member associations
  - All data includes timestamps

## 🔧 Development Commands

```bash
# Start development server
pnpm dev

# Generate Prisma client
pnpm exec prisma generate

# Run migrations
pnpm exec prisma migrate dev --name <migration_name>

# Reset database (WARNING: deletes all data)
pnpm exec prisma migrate reset

# Seed database with demo data
node prisma/seed.js

# Type check
pnpm exec tsc --noEmit

# ESLint check
pnpm lint
```

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── auth/               # Authentication endpoints
│   │   ├── projects/           # Project CRUD endpoints
│   │   └── tasks/              # Task CRUD endpoints
│   ├── (pages)/
│   │   ├── page.tsx            # Landing page
│   │   ├── login/              # Login page
│   │   ├── signup/             # Sign up page
│   │   ├── dashboard/          # Dashboard
│   │   ├── projects/           # Projects list
│   │   └── tasks/              # Tasks list
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Tailwind styles
├── components/                  # React components
│   ├── ProjectCreateForm.tsx   # Project creation
│   └── TaskCreateForm.tsx      # Task creation
├── lib/                        # Utilities
│   ├── auth.ts                 # Auth functions
│   ├── prisma.ts               # Database client
│   └── validations/            # Zod schemas
└── constants/
    └── roles.ts                # Role definitions

prisma/
├── schema.prisma               # Database schema
├── migrations/                 # Database migrations
└── seed.js                     # Database seeder
```

## 🔐 Environment Variables

Create `.env` file with:
```
DATABASE_URL=<your-postgresql-url>
AUTH_SECRET=<your-secret-key>
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

## 🧪 Testing the App

### Test Login Flow
1. Go to http://localhost:3000/login
2. Use demo credentials (pre-filled)
3. Click "Login"
4. Should redirect to dashboard

### Test Dashboard
1. After login, verify dashboard shows:
   - 5 Total Projects
   - 25 Total Tasks
   - 0 Completed Tasks
   - 25 Pending Tasks
   - Recent projects list

### Test API
Use the Projects and Tasks endpoints:
```bash
# Get all projects
curl -H "Cookie: taskorbit_session=<session_cookie>" \
  http://localhost:3000/api/projects

# Get all tasks
curl -H "Cookie: taskorbit_session=<session_cookie>" \
  http://localhost:3000/api/tasks
```

## 🐛 Troubleshooting

### Dev server won't start
```bash
# Check for port conflicts
lsof -i :3000

# Kill existing process
kill -9 <PID>

# Restart
pnpm dev
```

### Database connection error
1. Check `.env` has valid DATABASE_URL
2. Verify DATABASE_URL is accessible
3. Run migrations: `pnpm exec prisma migrate deploy`
4. Restart dev server

### Login not working
1. Check .env loads properly (should say "Environments: .env" when starting)
2. Verify database is accessible
3. Check browser console for errors (F12)
4. Check terminal for server errors

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Clear session

### Project Endpoints
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project (ADMIN/PM only)
- `GET /api/projects/[projectId]` - Get project details
- `PATCH /api/projects/[projectId]` - Update project (ADMIN/PM/Owner)
- `DELETE /api/projects/[projectId]` - Delete project (Owner/ADMIN)

### Task Endpoints
- `GET /api/tasks` - List all tasks (supports filters)
- `POST /api/tasks` - Create new task (ADMIN/PM only)
- `GET /api/tasks/[taskId]` - Get task details
- `PATCH /api/tasks/[taskId]` - Update task
- `DELETE /api/tasks/[taskId]` - Delete task

## 🚀 Production Deployment

### Before deploying:
1. Set strong AUTH_SECRET
2. Use production PostgreSQL database
3. Set NEXT_PUBLIC_APP_URL to production URL
4. Set NODE_ENV=production
5. Run `pnpm build` to test production build
6. Consider enabling Prisma Accelerate for performance

### Deploy to Vercel:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📞 Support

For issues or questions:
1. Check server logs: `pnpm dev` terminal output
2. Check browser console: F12 in browser
3. Check database connection in .env
4. Review error messages in UI

## ✨ Next Features to Implement

- [ ] Comments UI on tasks
- [ ] File upload functionality
- [ ] Notifications display
- [ ] Advanced analytics/charts
- [ ] Search and filter UI
- [ ] Dark mode toggle
- [ ] Pagination
- [ ] Bulk actions
- [ ] Task templates
- [ ] Export reports

---

**Happy building! 🎉**

Last Updated: 2026-06-03
