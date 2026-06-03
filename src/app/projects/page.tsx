import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromCookies } from '@/lib/auth';
import ProjectCreateForm from '@/components/ProjectCreateForm';

export default async function ProjectsPage() {
  const user = await getCurrentUserFromCookies();
  if (!user) redirect('/login');

  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: 'desc' },
    include: { owner: true, members: { include: { user: true } }, tasks: true },
  });

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900/95">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">Projects</p>
              <h1 className="text-3xl font-semibold">Project workspace</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-400">Manage your projects, deadlines, and team alignment in one place.</p>
            </div>
            <Link href="/dashboard" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
              Back to dashboard
            </Link>
          </div>

          <ProjectCreateForm />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <div key={project.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{project.name}</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{project.description}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {project.status}
                </span>
              </div>
              <div className="mt-5 grid gap-3 text-sm text-slate-600 dark:text-slate-400">
                <p>Owner: {project.owner.fullName}</p>
                <p>Members: {project.members.length}</p>
                <p>Tasks: {project.tasks.length}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
