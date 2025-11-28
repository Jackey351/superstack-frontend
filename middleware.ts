// middleware.ts
import {
  maintenanceModeMiddleware,
  maintenanceModeMiddlewareConfig,
  // blockingMiddleware,
  // blockingMiddlewareConfig,
  middlewares,
} from '@/lib/middlewares';

export default middlewares(
  // {
  //   middleware: blockingMiddleware(),
  //   config: blockingMiddlewareConfig,
  // },
  {
    middleware: maintenanceModeMiddleware(),
    config: maintenanceModeMiddlewareConfig,
  },
);

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|images|api/hz).*)',
  ],
};
