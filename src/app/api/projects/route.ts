import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { projectCreateSchema } from '@/lib/validations/project';

export async function GET(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      owner: true,
      members: { include: { user: true } },
      tasks: true,
    },
  });

  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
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

  const project = await prisma.project.create({
    data: {
      name: parse.data.name,
      description: parse.data.description,
      deadline: new Date(parse.data.deadline),
      ownerId: user.id,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: user.id,
      projectId: project.id,
      action: 'Created project',
      meta: { projectName: project.name },
    },
  });

  return NextResponse.json(project, { status: 201 });
}
