import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyEdgeToken } from './lib/auth-edge';

const COOKIE_NAME = 'realestate_crm_session';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;

  // 1. If not logged in and trying to access dashboard, redirect to login
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyEdgeToken(token);
    if (!payload) {
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete(COOKIE_NAME);
      return response;
    }

    // 2. Role-based Route Protection
    const { role } = payload;

    if (pathname.startsWith('/dashboard/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL(getRoleDashboard(role), req.url));
    }

    if (pathname.startsWith('/dashboard/agent') && role !== 'AGENT' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL(getRoleDashboard(role), req.url));
    }

    if (pathname.startsWith('/dashboard/client') && role !== 'CLIENT' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL(getRoleDashboard(role), req.url));
    }
  }

  // 3. If logged in and trying to access login/register, redirect to dashboard
  if (pathname === '/login' || pathname === '/register') {
    if (token) {
      const payload = await verifyEdgeToken(token);
      if (payload) {
        return NextResponse.redirect(new URL(getRoleDashboard(payload.role), req.url));
      }
    }
  }

  return NextResponse.next();
}

function getRoleDashboard(role: string): string {
  switch (role) {
    case 'ADMIN':
      return '/dashboard/admin';
    case 'AGENT':
      return '/dashboard/agent';
    case 'CLIENT':
    default:
      return '/dashboard/client';
  }
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/register',
  ],
};
