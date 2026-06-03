import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { taskCreateSchema } from '@/lib/validations/task';

export async function GET(req: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const params = await context.params;
  const task = await prisma.task.findUnique({
    where: { id: params.taskId },
    include: { project: true, assignee: true, comments: true },
  });

  if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  return NextResponse.json(task);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ taskId: string }> }) {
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

  const params = await context.params;
  const original = await prisma.task.findUnique({ where: { id: params.taskId } });
  if (!original) return NextResponse.json({ error: 'Task not found' }, { status: 404 });

  if (original.status === 'COMPLETED' && parse.data.assignedTo && parse.data.assignedTo !== original.assignedTo) {
    return NextResponse.json({ error: 'Completed tasks cannot be reassigned.' }, { status: 400 });
  }

  const updated = await prisma.task.update({
    where: { id: params.taskId },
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
      projectId: updated.projectId,
      taskId: updated.id,
      action: 'Updated task',
      meta: { title: updated.title, status: updated.status },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'ADMIN' && user.role !== 'PROJECT_MANAGER') {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  const params = await context.params;
  await prisma.task.delete({ where: { id: params.taskId } });
  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      taskId: params.taskId,
      action: 'Deleted task',
    },
  });

  return NextResponse.json({ success: true });
}
