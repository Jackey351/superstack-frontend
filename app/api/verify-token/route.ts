import { NextRequest, NextResponse } from 'next/server';
import { aesDecrypt } from '@/lib/utils/crypto';
import {
  IP_TOKEN_NAME,
  ipBlockerGeoConfig,
  ipBlockerVpnConfig,
} from '@/constants';
import { getIpTokenCookieOptions } from '@/lib/utils/cookieUtils';
import {
  getClientIP,
  checkGeo,
  checkVPN,
} from '@/lib/middlewares/items/blocking';

interface IpTokenData {
  ip: string;
  client_region: string;
  client_region_subdivision: string;
  client_city: string;
  vpn_type: string;
}

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // Get real client IP
    const realIPs = getClientIP(request);
    if (Object.values(realIPs).every((ip) => ip === null || ip === undefined)) {
      return NextResponse.json(
        { error: 'Unable to determine client IP' },
        { status: 400 },
      );
    }

    // Decrypt and verify token
    const ipInfoApiKey = process.env.IP_INFO_API_KEY;
    if (!ipInfoApiKey) {
      console.error('IP_INFO_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Service configuration error' },
        { status: 500 },
      );
    }

    const decryptedData: IpTokenData = JSON.parse(
      aesDecrypt(token, ipInfoApiKey),
    );

    console.log('decryptedData->', decryptedData);
    // Verify IP match (production environment)
    if (process.env.NODE_ENV === 'production') {
      for (const value of Object.values(realIPs)) {
        if (!!value && value !== decryptedData.ip) {
          console.error(
            `IP mismatch: token=${decryptedData.ip}, real=${value}, realIPs=${JSON.stringify(realIPs)}`,
          );
          break;
          // return NextResponse.json(  // Easy to misjudge, temporarily removed
          //   { error: 'IP verification failed' },
          //   { status: 403 },
          // );
        }
      }
    }

    // Check geographic restrictions
    const geoBlocked = checkGeo(decryptedData, ipBlockerGeoConfig);
    const vpnBlocked = checkVPN(decryptedData, ipBlockerVpnConfig);

    if (geoBlocked) {
      const response = NextResponse.json({
        blocked: true,
        reason: 'geo',
        message: 'Access from your current location is not permitted.',
        geoData: decryptedData,
      });
      response.cookies.set(IP_TOKEN_NAME, token, getIpTokenCookieOptions());
      return response;
    }

    if (vpnBlocked) {
      const response = NextResponse.json({
        blocked: true,
        reason: 'vpn',
        message: 'Please disable your VPN to proceed.',
        vpnData: decryptedData,
      });
      response.cookies.set(IP_TOKEN_NAME, token, getIpTokenCookieOptions());
      return response;
    }

    // Verification passed, set cookie
    const response = NextResponse.json({
      blocked: false,
      message: 'Access granted',
    });

    response.cookies.set(IP_TOKEN_NAME, token, getIpTokenCookieOptions());

    return response;
  } catch (error) {
    console.error('Token verification failed:', error);
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
  }
}
