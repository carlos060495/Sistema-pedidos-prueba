import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'fallback-secret-change-in-production'
);

const PUBLIC_PATHS = ['/login', '/register', '/api/auth/login', '/api/auth/register'];

const ROLE_PREFIX: Record<string, string[]> = {
  admin: ['/admin'],
  facturador: ['/facturador'],
  repartidor: ['/repartidor'],
  usuario: ['/usuario'],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow static assets
  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }

  // Get session token
  const token = request.cookies.get('sp_session')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, SECRET);
    const role = payload.role as string;

    // Root redirect by role
    if (pathname === '/') {
      const redirectMap: Record<string, string> = {
        admin: '/admin/dashboard',
        facturador: '/facturador/orders',
        repartidor: '/repartidor/orders',
        usuario: '/usuario/catalog',
      };
      return NextResponse.redirect(new URL(redirectMap[role] ?? '/login', request.url));
    }

    // Guard role-specific paths
    for (const [r, prefixes] of Object.entries(ROLE_PREFIX)) {
      if (prefixes.some((p) => pathname.startsWith(p)) && role !== r && role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }

    return NextResponse.next();
  } catch {
    // Invalid / expired token
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('sp_session');
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
