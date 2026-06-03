import { NextResponse } from 'next/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromCookies } from '@/lib/auth';

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

export default async function DashboardPage() {
  const user = await getCurrentUserFromCookies();
  if (!user) {
    redirect('/login');
  }

  const [totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks, recentProjects, recentActivities] = await Promise.all([
    prisma.project.count(),
    prisma.task.count(),
    prisma.task.count({ where: { status: 'COMPLETED' } }),
    prisma.task.count({ where: { status: { not: 'COMPLETED' } } }),
    prisma.task.count({ where: { dueDate: { lt: new Date() }, status: { not: 'COMPLETED' } } }),
    prisma.project.findMany({ orderBy: { updatedAt: 'desc' }, take: 4, include: { owner: true } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 7,
      include: { actor: true, project: true, task: true },
    }),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900/95">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">Dashboard</p>
              <h1 className="mt-3 text-3xl font-semibold">Welcome back, {user.fullName}</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-400">Review your active workload, project progress, and recent collaboration activity.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <a href="/projects" className="rounded-2xl bg-slate-100 px-5 py-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                Projects
              </a>
              <a href="/tasks" className="rounded-2xl bg-slate-100 px-5 py-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                Tasks
              </a>
              <a href="/login" className="rounded-2xl bg-slate-100 px-5 py-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                Account
              </a>
            </div>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: 'Total Projects', value: totalProjects },
            { label: 'Total Tasks', value: totalTasks },
            { label: 'Completed Tasks', value: completedTasks },
            { label: 'Pending Tasks', value: pendingTasks },
            { label: 'Overdue Tasks', value: overdueTasks },
          ].map((card) => (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="mt-4 text-3xl font-semibold">{card.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-semibold">Recent Projects</h2>
            <div className="mt-5 space-y-4">
              {recentProjects.map((project) => (
                <div key={project.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                  <p className="font-semibold">{project.name}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Owner: {project.owner.fullName}</p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Deadline: {formatDate(project.deadline)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900 xl:col-span-2">
            <h2 className="text-lg font-semibold">Recent Activity</h2>
            <div className="mt-5 space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{new Date(activity.createdAt).toLocaleString()}</p>
                  <p className="mt-1 text-sm font-semibold">{activity.action}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {activity.project ? `Project: ${activity.project.name}` : ''} {activity.task ? `• Task: ${activity.task.title}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
