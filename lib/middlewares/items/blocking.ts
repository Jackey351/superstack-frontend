import { NextRequest, NextResponse } from 'next/server';
import { aesDecrypt } from '../../utils/crypto';
import type { Config, NextMiddleware } from '../mw';
import { middlewareResponse } from '../utils';
import {
  ipInfoApiKey,
  ipBlockerGeoConfig,
  ipBlockerVpnConfig,
  ipBlockerWhitelist,
  allowDisableBlocking,
  IP_TOKEN_NAME,
} from '@/constants';
import { getIpTokenCookieOptions } from '../../utils/cookieUtils';

interface BlockingOptions {
  cookieName?: string;
  geoRestrictedMessage?: string;
  vpnRestrictedMessage?: string;
  invalidRequestMessage?: string;
  geoRestrictedPageUrl?: string;
  vpnRestrictedPageUrl?: string;
}

/**
 * Extract the real client IP address from NextRequest
 * @param request NextRequest object
 * @returns Client IP address or null
 */
export const getClientIP = (
  request: NextRequest,
): {
  requestIp: string | null;
  realIP: string | null;
  forwardedForIp: string | null;
  cfConnectingIP: string | null;
  xForwardedHost: string | null;
  clientIP: string | null;
} => {
  // 1. Try built-in ip property
  // @ts-expect-error try
  const requestIp = request.ip;

  // 2. Check x-real-ip header (usually set by reverse proxies like Nginx)
  const realIP = request.headers.get('x-real-ip');

  // 3. Check x-forwarded-for header (list of IPs in proxy chain)
  const forwardedFor = request.headers.get('x-forwarded-for');
  const forwardedForIp = forwardedFor?.split(',')[0]?.trim() || null;

  // 4. Check other possible headers
  const cfConnectingIP = request.headers.get('cf-connecting-ip'); // Cloudflare

  // 5. Check x-forwarded-host header (host header in proxy chain)
  const xForwardedHost = request.headers.get('x-forwarded-host');

  // 6. Try to get from connection info (may not always be available)
  const clientIP = request.headers.get('x-client-ip');

  return {
    requestIp,
    realIP,
    forwardedForIp,
    cfConnectingIP,
    xForwardedHost,
    clientIP,
  };
};

const isDev = process.env.NODE_ENV === 'development';

type GeoRule = [string?, string?, string?];

interface ReqIpInfo {
  client_region?: string;
  client_region_subdivision?: string;
  client_city?: string;
  vpn_type?: string;
}

export const checkGeo = (
  reqInfo: ReqIpInfo,
  blockingScopes: string[],
): boolean => {
  const clientRegion = (reqInfo.client_region || '').toUpperCase();
  const clientRegionSubdivision = (
    reqInfo.client_region_subdivision || ''
  ).toUpperCase();
  const clientCity = (reqInfo.client_city || '').toUpperCase();

  const geoRules: GeoRule[] = [];

  for (const rule of blockingScopes) {
    const parts = rule.split(',').map((part) => (part || '').toUpperCase());
    geoRules.push([parts[0], parts[1], parts[2]]);
  }

  for (const rule of geoRules) {
    let match = true;

    if (rule[0] && rule[0] !== '' && rule[0] !== clientRegion) {
      match = false;
    }
    if (rule[1] && rule[1] !== '' && rule[1] !== clientRegionSubdivision) {
      match = false;
    }
    if (rule[2] && rule[2] !== '' && rule[2] !== clientCity) {
      match = false;
    }

    if (match) {
      return true; // matched blocking rule
    }
  }

  return false;
};

export const checkVPN = (
  reqInfo: ReqIpInfo,
  blockingScopes: string[],
): boolean => {
  const vpnRules = blockingScopes.map((part) => (part || '').toLowerCase());

  if (reqInfo.vpn_type && vpnRules.includes(reqInfo.vpn_type.toLowerCase())) {
    return true;
  }

  return false;
};

const isOnRestrictedPage = (
  request: NextRequest,
  geoRestrictedPageUrl: string,
  vpnRestrictedPageUrl: string,
) => {
  return (
    request.nextUrl.pathname.startsWith(geoRestrictedPageUrl) ||
    request.nextUrl.pathname.startsWith(vpnRestrictedPageUrl)
  );
};

export const blockingMiddleware = (
  options: BlockingOptions = {},
): NextMiddleware => {
  const {
    cookieName = IP_TOKEN_NAME,
    geoRestrictedMessage = 'Access Restricted: Access from your current location is not permitted.',
    // vpnRestrictedMessage = 'Access Restricted: Please disable your VPN to proceed.',

    geoRestrictedPageUrl = '/restricted',
    vpnRestrictedPageUrl = '/vpn-restricted',
  } = options;

  return async (request: NextRequest) => {
    const pathname = request.nextUrl.pathname;

    // Skip API routes and static resources
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/_next/') ||
      pathname.startsWith('/restricted') ||
      pathname.startsWith('/vpn-restricted')
    ) {
      return NextResponse.next();
    }

    const isDisabledBlocking =
      (request.cookies.get(`x-blocking`)?.value || 'false') === 'false';
    const shouldSkip = isDisabledBlocking && allowDisableBlocking;

    // If no restrictions configured, allow access
    if (
      (!ipBlockerGeoConfig.length && !ipBlockerVpnConfig.length) ||
      shouldSkip
    ) {
      return NextResponse.next();
    }

    // If user is on restricted page, allow access to those pages
    if (
      isOnRestrictedPage(request, geoRestrictedPageUrl, vpnRestrictedPageUrl)
    ) {
      return NextResponse.next();
    }

    // Check IP whitelist
    const ip = getClientIP(request);
    if (
      ipBlockerWhitelist.includes(
        ip.realIP ||
          ip.forwardedForIp ||
          ip.cfConnectingIP ||
          ip.xForwardedHost ||
          ip.clientIP ||
          '',
      )
    ) {
      return NextResponse.next();
    }

    // Check for IP token in cookies
    const clqIpToken = request.cookies.get(cookieName)?.value;
    const clqIpTokenFromQuery = request.nextUrl.searchParams.get('token');
    console.log('cookieName->', cookieName, clqIpToken);
    // Handle token from query parameter
    if (clqIpTokenFromQuery) {
      const response = NextResponse.redirect(
        new URL(request.nextUrl.pathname, request.url),
      );
      response.cookies.set(
        cookieName,
        clqIpTokenFromQuery,
        getIpTokenCookieOptions(),
      );
      return response;
    }

    // If no token, let frontend handle it - allow access
    if (!clqIpToken) {
      console.log('No IP token found, allowing access for frontend to handle');
      return NextResponse.next();
    }

    // If token exists, validate it and check geo blocking
    if (ipInfoApiKey) {
      try {
        const decrypted = aesDecrypt(clqIpToken, ipInfoApiKey);
        const ipInfo: {
          ip: string;
          client_region: string;
          client_region_subdivision: string;
          client_city: string;
          vpn_type: string;
        } = JSON.parse(decrypted);

        if (isDev) {
          console.log('ipInfo->: ', ipInfo);
          console.log('reqIp->', ip);
        }

        // Verify IP matches (production only)
        const realIp =
          ip.realIP ||
          ip.forwardedForIp ||
          ip.cfConnectingIP ||
          ip.xForwardedHost ||
          ip.clientIP ||
          '';
        if (!isDev && realIp !== ipInfo.ip) {
          console.error(`IP mismatch: token=${ipInfo.ip}, real=${ip}`);
          // Clear invalid token and let frontend handle re-verification
          const response = NextResponse.next();
          response.cookies.delete(cookieName);
          return response;
        }

        // Check geographic restrictions
        const geoBlocked = checkGeo(ipInfo, ipBlockerGeoConfig);
        if (geoBlocked) {
          console.log('Geographic restriction triggered');
          return middlewareResponse(request, {
            json: {
              message: geoRestrictedMessage,
              status: 403,
            },
            redirectUrl: geoRestrictedPageUrl,
          });
        }

        // Check VPN restrictions
        // const vpnBlocked = checkVPN(ipInfo, ipBlockerVpnConfig);
        // if (vpnBlocked) {
        //   console.log('VPN restriction triggered');
        //   return middlewareResponse(request, {
        //     json: {
        //       message: vpnRestrictedMessage,
        //       status: 403,
        //     },
        //     redirectUrl: vpnRestrictedPageUrl,
        //   });
        // }

        // Token is valid and no restrictions, allow access
        console.log('IP token validated successfully, access granted');
        return NextResponse.next();
      } catch (error) {
        console.error('🛑 Error decrypting IP token:', error);
        // Clear invalid token and let frontend handle re-verification
        const response = NextResponse.next();
        response.cookies.delete(cookieName);
        return response;
      }
    } else {
      console.error('🛑 IP_INFO_API_KEY is not set');
      // Without API key, we can't validate tokens, so allow access
      return NextResponse.next();
    }
  };
};

export const config: Config = {
  matcher: ['/', '/*path'],
};
