import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect /department/:slug/home -> /department/:slug
  const match = pathname.match(/^\/department\/([^/]+)\/home$/);
  if (match) {
    const slug = match[1];
    return NextResponse.redirect(
      new URL(`/department/${slug}`, request.url)
    );
  }

  if (/^\/school\/[^/]+\/programs$/.test(pathname)) {
    const url = request.nextUrl.clone();
    ['school', 'search', 'duration', 'degree', 'specialization'].forEach((key) =>
      url.searchParams.delete(key)
    );
    if (url.search !== request.nextUrl.search) {
      return NextResponse.redirect(url, 301);
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set('x-pathname', pathname);

  if (pathname === "/&") {
    return NextResponse.redirect(new URL("/", request.url), 301);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],

};