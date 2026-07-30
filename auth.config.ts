import type { NextAuthConfig } from 'next-auth';
import { NextResponse } from 'next/server';

export const authConfig = {
  providers: [],
  callbacks: {
    // Carry the role on the JWT and surface it on the session. These run inside
    // the proxy (which uses NextAuth(authConfig).auth) so the `authorized` check
    // below can see `auth.user.role`. Without them, role is undefined in the
    // proxy and every admin/vendor is wrongly redirected to /unauthorized.
    // auth.ts overrides these with fuller versions for the app server.
    jwt({ token, user }: any) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.sub;
        session.user.role = token.role;
      }
      return session;
    },
    authorized({ request, auth }: any) {
      const { pathname } = request.nextUrl;
      const role = auth?.user?.role;

      const adminPaths = [/^\/admin\/(.*)/];
      const vendorPaths = [/^\/vendor\/(.*)/];
      const userPaths = [/^\/user\/(.*)/, /^\/checkout/, /^\/order\/(.*)/, /^\/profile/];

      const isAdminPath = adminPaths.some((p) => p.test(pathname));
      const isVendorPath = vendorPaths.some((p) => p.test(pathname));
      const isUserPath = userPaths.some((p) => p.test(pathname));
      const isProtected = isAdminPath || isVendorPath || isUserPath;

      if (!auth && isProtected) {
        const signInUrl = new URL('/sign-in', request.url);
        signInUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(signInUrl);
      }

      if (auth && isAdminPath && role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }

      if (auth && isVendorPath && role !== 'vendor' && role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }

      if (!request.cookies.get('sessionCartId')) {
        const sessionCartId = crypto.randomUUID();
        const response = NextResponse.next({
          request: {
            headers: new Headers(request.headers),
          },
        });
        response.cookies.set('sessionCartId', sessionCartId);
        return response;
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
