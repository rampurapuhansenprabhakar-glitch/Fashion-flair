import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Routes that bypass the login gate entirely
const BYPASS_PATHS = [
    '/login',
    '/api/',
    '/_next/',
    '/favicon.ico',
    '/uploads/',
    '/admin-login',
    '/admin-dashboard',
    // Google requires these policy pages to be readable before users sign in.
    '/privacy-policy',
    '/terms-conditions',
    '/refund-policy',
    '/contact-us',
];

export async function middleware(request) {
    const { pathname } = request.nextUrl;

    // Always let bypass paths through
    if (BYPASS_PATHS.some(p => pathname.startsWith(p))) {
        return NextResponse.next();
    }

    // Validate the signed NextAuth token instead of trusting the presence of a cookie.
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
    });
    if (token) return NextResponse.next();

    // Check for guest cookie (set when user clicks "Continue without signing in")
    const guestCookie = request.cookies.get('ff_guest');
    if (guestCookie?.value === 'true') return NextResponse.next(); // Guest

    // Neither logged in nor guest → redirect to login
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|uploads).*)'],
};
