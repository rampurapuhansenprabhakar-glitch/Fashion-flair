import { NextResponse } from 'next/server';

// Routes that bypass the login gate entirely
const BYPASS_PATHS = [
    '/login',
    '/api/',
    '/_next/',
    '/favicon.ico',
    '/uploads/',
    '/admin-login',
    '/admin-dashboard',
];

export function middleware(request) {
    const { pathname } = request.nextUrl;

    // Always let bypass paths through
    if (BYPASS_PATHS.some(p => pathname.startsWith(p))) {
        return NextResponse.next();
    }

    // Check for NextAuth session cookie (set after Google login)
    const sessionCookie =
        request.cookies.get('next-auth.session-token') ||
        request.cookies.get('__Secure-next-auth.session-token');

    if (sessionCookie) return NextResponse.next(); // Logged in

    // Check for guest cookie (set when user clicks "Continue without signing in")
    const guestCookie = request.cookies.get('ff_guest');
    if (guestCookie?.value === 'true') return NextResponse.next(); // Guest

    // Neither logged in nor guest → redirect to login
    return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|uploads).*)'],
};
