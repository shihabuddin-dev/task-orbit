import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple role-based middleware skeleton. Wire into Better Auth session retrieval.
export async function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();

  // Example: protect /admin routes
  if (url.pathname.startsWith('/admin')) {
    // Retrieve session from cookie or authorization header using Better Auth
    // Placeholder: implement actual session retrieval
    const sessionToken = req.cookies.get('session')?.value;
    if (!sessionToken) {
      url.pathname = '/auth/login';
      return NextResponse.redirect(url);
    }

    // Validate session and role (pseudo)
    // const session = await validateSession(sessionToken);
    // if (!session) { redirect }
    // const user = await prisma.user.findUnique({ where: { id: session.userId } });
    // if (user?.role !== 'ADMIN') { return NextResponse.redirect(new URL('/unauthorized', req.url)); }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
