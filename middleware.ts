import { type NextRequest, NextResponse } from 'next/server';

const protectedRoutes = ['/checkout'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    const sessionCookie = request.cookies.get(
      process.env.COOKIE_NAME || 'travel_auth_session'
    )?.value;

    if (!sessionCookie) {
      const redirectUrl = new URL('/', request.url);
      redirectUrl.searchParams.set('auth', 'login');
      redirectUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)',],
};