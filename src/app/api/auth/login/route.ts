import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createSessionResponse } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parse = loginSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ error: parse.error.flatten().formErrors.join(' ') }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parse.data.email.toLowerCase() } });
  if (!user || !verifyPassword(parse.data.password, user.passwordHash)) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  return createSessionResponse({ id: user.id, email: user.email, role: user.role });
}
