import { request } from '@/lib/request';

export function requestCheckWalletAuth(data: {
  wallet_address: string;
  invite_code?: string;
}) {
  return request.post<{
    status: 'Authorized' | 'BindSuccess' | 'BindFailed' | 'Unauthorized';
  }>('/api/invite', { data });
}

export function requestCheckWalletAuthWithoutCode(data: {
  wallet_address: string;
}): Promise<{
  status: 'Success' | 'AlreadyExists' | 'Failed' | 'Expired';
}> {
  return request.post('/api/enter-without-invite', { data });
}

export function checkAccessCodeAuthorization(data: { wallet_address: string }) {
  return request.post<{
    status: 'Authorized' | 'Unauthorized';
  }>('/api/access-code/check', { data });
}

export function bindAccessCode(data: { code: string; wallet_address: string }) {
  return request.post<{
    success: boolean;
    message: string;
  }>('/api/access-code/bind', {
    data,
    xWalletAddress: data.wallet_address,
  });
}

/**
 * Validate a JWT token using the backend validate endpoint.
 * 
 * @param token - Optional JWT token to validate. If not provided, uses the stored access token.
 * @returns Validation result with wallet_address and user_id if valid, or error if invalid.
 */
export function validateJwtToken(token?: string) {
  // If token is provided, pass it in body. Otherwise, request will use stored token in Authorization header.
  return request.post<{
    valid: boolean;
    wallet_address?: string;
    user_id?: string;
    error?: string;
  }>('/api/auth/validate', {
    data: token ? { token } : {},
    // If token provided, use it; otherwise request will use stored token
    xAccessToken: token,
  });
}
