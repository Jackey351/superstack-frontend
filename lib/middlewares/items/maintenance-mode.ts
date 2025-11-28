import { NextRequest } from 'next/server';
import type { Config, NextMiddleware } from '../mw';
import { middlewareResponse } from '../utils';
import { maintenanceUntil } from '@/constants';

interface Options {
  maintenancePageUrl?: string;
}

export const maintenanceModeMiddleware = (
  options: Options = {},
): NextMiddleware => {
  const { maintenancePageUrl = '/maintenance' } = options;

  return (request: NextRequest) => {
    const isMaintenanceActive = maintenanceUntil
      ? Date.now() < maintenanceUntil
      : false;
    const isOnMaintenancePage = request.nextUrl.pathname === maintenancePageUrl;

    // If maintenance has ended and user is on maintenance page, redirect to home
    if (!isMaintenanceActive && isOnMaintenancePage) {
      return middlewareResponse(request, {
        redirectUrl: '/',
      });
    }

    // If maintenance is active and user is not on maintenance page, redirect to maintenance
    if (isMaintenanceActive && !isOnMaintenancePage) {
      return middlewareResponse(request, {
        json: {
          message: 'Maintenance mode is active, please try again later',
          status: 503,
        },
        redirectUrl: maintenancePageUrl,
      });
    }

    return null; // Continues to the next middleware
  };
};

export const config: Config = {
  matcher: ['/', '/*path'],
};
