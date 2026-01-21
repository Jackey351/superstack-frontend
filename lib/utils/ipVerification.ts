import { getIpTokenFromCookie } from './cookieUtils';
interface IpTokenResponse {
  token?: string;
  error?: string;
  success?: boolean;
  message?: string;
}

interface VerifyTokenResponse {
  blocked: boolean;
  reason?: 'geo' | 'vpn';
  message: string;
  error?: string;
  geoData?: Record<string, string>;
  vpnData?: Record<string, string>;
}

/**
 * Get encrypted token from IP info service
 */
export const fetchIpToken = async (
  ipInfoApiBaseUrl: string,
  appId: string,
): Promise<string | undefined> => {
  try {
    const response = await fetch(`${ipInfoApiBaseUrl}/ip/get-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        appId,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (response.ok) {
      const data: IpTokenResponse = await response.json();

      if (data.success === false) {
        console.error('IP service error:', data.error);
      }

      const token = data.token;
      if (token) {
        console.log('Successfully obtained token from new API endpoint');
        return token;
      }
    } else {
      console.error(`New API HTTP error: ${response.status}`);
    }
  } catch (error) {
    console.log(error);
  }
};

/**
 * Verify IP token and check geographic restrictions
 */
export const verifyIpToken = async (
  token: string,
): Promise<VerifyTokenResponse> => {
  try {
    const response = await fetch('/api/verify-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    const data: VerifyTokenResponse = await response.json();

    console.log('->>>>>>>>>>verifyIpToken response data->', data);

    if (!response.ok) {
      throw new Error(data.error || 'Verification failed');
    }

    return data;
  } catch (error) {
    console.error('Token verification failed:', error);
    return {
      blocked: true,
      reason: 'geo',
      message: 'Unable to verify location. Please try again later.',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

/**
 * Complete IP verification process
 */
export const performIpVerification = async (): Promise<{
  success: boolean;
  blocked: boolean;
  reason?: string;
  message?: string;
}> => {
  try {
    // Check if valid token already exists
    const existingToken = getIpTokenFromCookie();

    if (existingToken) {
      // Verify existing token
      const result = await verifyIpToken(existingToken);
      if (!result.blocked) {
        return { success: true, blocked: false };
      }
    }

    // Get new token
    const ipInfoApiBaseUrl = process.env.NEXT_PUBLIC_IP_INFO_API_BASE_URL;
    const appId = process.env.NEXT_PUBLIC_APP_ID;

    if (!ipInfoApiBaseUrl || !appId) {
      throw new Error('IP verification service not configured');
    }

    const token = await fetchIpToken(ipInfoApiBaseUrl, appId);

    if (!token) {
      throw new Error('Failed to obtain IP token');
    }

    // Verify new token
    const result = await verifyIpToken(token);

    return {
      success: !result.blocked,
      blocked: result.blocked,
      reason: result.reason,
      message: result.message,
    };
  } catch (error) {
    console.error('IP verification process failed:', error);
    return {
      success: false,
      blocked: true,
      message: 'IP verification service temporarily unavailable',
    };
  }
};
