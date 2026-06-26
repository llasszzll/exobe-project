import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Next.js 16 renamed the `middleware` convention to `proxy`. This enforces the
// role-based route protection in auth.config.ts's `authorized` callback.
// Defense-in-depth only: server actions must ALSO verify auth/role themselves
// (see lib/auth-gaurd.ts), since actions are POSTed to the page route.
export default NextAuth(authConfig).auth;

export const config = {
  // Skip Next internals, the auth API, and static assets so auth logic does not
  // run on every CSS/JS/image request (per Next.js proxy docs recommendation).
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)'],
};
