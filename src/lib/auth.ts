import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies as nextCookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma';
import type { Role } from '@/constants/roles';

const COOKIE_NAME = 'taskorbit_session';
const SECRET = process.env.AUTH_SECRET || 'please_change_this_secret';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type SessionPayload = {
  id: string;
  email: string;
  role: Role;
  exp: number;
};

function signSession(payload: SessionPayload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

function verifySession(token: string) {
  const [data, signature] = token.split('.');
  if (!data || !signature) return null;
  const expected = createHmac('sha256', SECRET).update(data).digest('base64url');
  const isValid = timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!isValid) return null;

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split('$');
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64).toString('hex');
  return timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
}

export async function getCurrentUserFromCookies() {
  const cookieStore = await nextCookies();
  const cookie = cookieStore.get(COOKIE_NAME)?.value;
  if (!cookie) return null;
  const payload = verifySession(cookie);
  if (!payload) return null;
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  return user;
}

export async function getCurrentUserFromRequest(req: NextRequest) {
  const cookie = req.cookies.get(COOKIE_NAME)?.value;
  if (!cookie) return null;
  const payload = verifySession(cookie);
  if (!payload) return null;
  return prisma.user.findUnique({ where: { id: payload.id } });
}

export function createSessionResponse(user: { id: string; email: string; role: Role }, body?: Record<string, unknown>) {
  const payload: SessionPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE,
  };
  const token = signSession(payload);

  const response = NextResponse.json({ user, ...(body || {}) });
  response.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    maxAge: MAX_AGE,
  });

  return response;
}

export function clearSessionResponse() {
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    maxAge: 0,
  });
  return response;
}
