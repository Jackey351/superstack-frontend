import { IP_TOKEN_NAME } from '@/constants';

/**
 * Get IP Token cookie configuration
 */
export const getIpTokenCookieOptions = () => ({
  path: '/',
  expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  httpOnly: false, // Allow JavaScript access for frontend verification
  secure: process.env.NODE_ENV === 'production', // Use HTTPS in production
  sameSite: 'lax' as const, // Prevent CSRF attacks
});

/**
 * Get IP token from browser cookie
 */
export const getIpTokenFromCookie = (): string | undefined => {
  if (typeof document === 'undefined') {
    return undefined; // Server-side environment
  }

  const cookies = document.cookie.split('; ');
  const tokenCookie = cookies.find((cookie) =>
    cookie.startsWith(`${IP_TOKEN_NAME}=`),
  );

  return tokenCookie?.split('=')[1];
};
