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
