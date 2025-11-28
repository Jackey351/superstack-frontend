import { IP_TOKEN_NAME } from '@/constants';

/**
 * 获取IP Token的cookie配置
 */
export const getIpTokenCookieOptions = () => ({
  path: '/',
  expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24小时
  httpOnly: false, // 允许JavaScript访问，以便前端验证
  secure: process.env.NODE_ENV === 'production', // 生产环境使用HTTPS
  sameSite: 'lax' as const, // 防止CSRF攻击
});

/**
 * 从浏览器cookie中获取IP token
 */
export const getIpTokenFromCookie = (): string | undefined => {
  if (typeof document === 'undefined') {
    return undefined; // 服务端环境
  }

  const cookies = document.cookie.split('; ');
  const tokenCookie = cookies.find((cookie) =>
    cookie.startsWith(`${IP_TOKEN_NAME}=`),
  );

  return tokenCookie?.split('=')[1];
};
