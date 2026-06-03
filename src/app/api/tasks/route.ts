import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { taskCreateSchema } from '@/lib/validations/task';

export async function GET(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const projectId = req.nextUrl.searchParams.get('projectId');
  const status = req.nextUrl.searchParams.get('status');
  const priority = req.nextUrl.searchParams.get('priority');
  const assignedTo = req.nextUrl.searchParams.get('assignedTo');

  const where: any = {};
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (assignedTo) where.assignedTo = assignedTo;

  const tasks = await prisma.task.findMany({
    orderBy: { updatedAt: 'desc' },
    where,
    include: {
      project: true,
      assignee: true,
    },
  });

  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'ADMIN' && user.role !== 'PROJECT_MANAGER') {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  const body = await req.json();
  const parse = taskCreateSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: parse.error.flatten().formErrors.join(' ') }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      projectId: parse.data.projectId,
      title: parse.data.title,
      description: parse.data.description,
      assignedTo: parse.data.assignedTo ?? null,
      priority: parse.data.priority,
      status: parse.data.status,
      dueDate: parse.data.dueDate ? new Date(parse.data.dueDate) : null,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      projectId: task.projectId,
      taskId: task.id,
      action: 'Created task',
      meta: { taskTitle: task.title },
    },
  });

  return NextResponse.json(task, { status: 201 });
}
