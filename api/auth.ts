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
    ...data,
    xWalletAddress: data.wallet_address,
  });
}

