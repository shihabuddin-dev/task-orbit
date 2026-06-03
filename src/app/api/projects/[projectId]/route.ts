import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { projectCreateSchema } from '@/lib/validations/project';

export async function GET(req: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const params = await context.params;
  const project = await prisma.project.findUnique({
    where: { id: params.projectId },
    include: {
      owner: true,
      members: { include: { user: true } },
      tasks: true,
      activity: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });

  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'ADMIN' && user.role !== 'PROJECT_MANAGER') {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  const body = await req.json();
  const parse = projectCreateSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: parse.error.flatten().formErrors.join(' ') }, { status: 400 });
  }

  const params = await context.params;
  const project = await prisma.project.update({
    where: { id: params.projectId },
    data: {
      name: parse.data.name,
      description: parse.data.description,
      deadline: new Date(parse.data.deadline),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      projectId: project.id,
      action: 'Updated project',
      meta: { projectName: project.name },
    },
  });

  return NextResponse.json(project);
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'ADMIN' && user.role !== 'PROJECT_MANAGER') {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  const params = await context.params;
  await prisma.project.delete({ where: { id: params.projectId } });
  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      projectId: params.projectId,
      action: 'Deleted project',
    },
  });

  return NextResponse.json({ success: true });
}
