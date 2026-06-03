import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromCookies } from '@/lib/auth';
import TaskCreateForm from '@/components/TaskCreateForm';

export default async function TasksPage() {
  const user = await getCurrentUserFromCookies();
  if (!user) redirect('/login');

  const [projects, tasks] = await Promise.all([
    prisma.project.findMany({ orderBy: { name: 'asc' } }),
    prisma.task.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { project: true, assignee: true },
    }),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-2 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900/95 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">Tasks</p>
            <h1 className="text-3xl font-semibold">Task tracker</h1>
          </div>
          <Link href="/dashboard" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
            Back to dashboard
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <TaskCreateForm projects={projects} />
        </div>

        <div className="grid gap-4">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">{task.priority}</p>
                  <h2 className="text-xl font-semibold">{task.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{task.description || 'No description provided.'}</p>
                </div>
                <div className="space-y-2 text-right text-sm text-slate-600 dark:text-slate-400">
                  <p>Project: {task.project.name}</p>
                  <p>Status: {task.status}</p>
                  <p>Assignee: {task.assignee?.fullName ?? 'Unassigned'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
