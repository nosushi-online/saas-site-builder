import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Domaine principal du SaaS (ex: votresaas.com)
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';

function applySecurityHeaders(response: NextResponse) {
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), geolocation=(), microphone=()');
  return response;
}

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Retirer le port en développement
  const host = hostname.replace(/:\d+$/, '');

  // Domaine principal → pas de rewrite
  if (host === ROOT_DOMAIN || host === `www.${ROOT_DOMAIN}` || host === 'localhost') {
    return applySecurityHeaders(NextResponse.next());
  }

  // Détecter un sous-domaine
  // Ex: mon-site.votresaas.com → subdomain = "mon-site"
  const isSubdomain = host.endsWith(`.${ROOT_DOMAIN}`) && host !== ROOT_DOMAIN;

  if (isSubdomain) {
    const subdomain = host.replace(`.${ROOT_DOMAIN}`, '');

    // Éviter les sous-domaines réservés
    const reserved = ['www', 'app', 'admin', 'api', 'dashboard'];
    if (reserved.includes(subdomain)) {
      return applySecurityHeaders(NextResponse.next());
    }

    // Rewrite interne vers /sites/[subdomain]/...
    const pathname = url.pathname;
    url.pathname = `/sites/${subdomain}${pathname === '/' ? '' : pathname}`;

    return applySecurityHeaders(NextResponse.rewrite(url));
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
