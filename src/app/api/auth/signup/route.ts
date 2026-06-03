import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSessionResponse } from '@/lib/auth';

const signUpSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parse = signUpSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: parse.error.flatten().formErrors.join(' ') }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parse.data.email } });
  if (existing) {
    return NextResponse.json({ error: 'Email already exists.' }, { status: 400 });
  }

  const passwordHash = hashPassword(parse.data.password);
  const user = await prisma.user.create({
    data: {
      fullName: parse.data.fullName,
      email: parse.data.email.toLowerCase(),
      passwordHash,
      role: 'TEAM_MEMBER',
    },
  });

  return createSessionResponse({ id: user.id, email: user.email, role: user.role });
}
