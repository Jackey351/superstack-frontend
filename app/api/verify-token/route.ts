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

    // 获取真实客户端IP
    const realIPs = getClientIP(request);
    if (Object.values(realIPs).every((ip) => ip === null || ip === undefined)) {
      return NextResponse.json(
        { error: 'Unable to determine client IP' },
        { status: 400 },
      );
    }

    // 解密并验证token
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
    // 验证IP匹配（生产环境）
    if (process.env.NODE_ENV === 'production') {
      for (const value of Object.values(realIPs)) {
        if (!!value && value !== decryptedData.ip) {
          console.error(
            `IP mismatch: token=${decryptedData.ip}, real=${value}, realIPs=${JSON.stringify(realIPs)}`,
          );
          break;
          // return NextResponse.json(  // 容易误判，暂时去掉
          //   { error: 'IP verification failed' },
          //   { status: 403 },
          // );
        }
      }
    }

    // 检查地理位置限制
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

    // 验证通过，设置cookie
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
