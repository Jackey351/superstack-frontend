import { request } from '@/lib/request';

export type CWIUpdatePayload = {
  customer_id?: string;
  is_kyc_done?: boolean;
  transfer_id?: string;
  withdraw_id?: string;
  open_on_trading_page?: boolean;
  extra?: string;
};

export type CWIResponse = {
  customer_id?: string;
  is_kyc_done?: boolean;
  transfer_id?: string;
  withdraw_id?: string;
  open_on_trading_page?: boolean;
  extra?: string;
};

export function fetchCWI(address: string) {
  return request.get<CWIResponse>('/api/cwi', {
    xWalletAddress: address,
  });
}

export function updateCWI(payload: CWIUpdatePayload, accessToken: string) {
  return request
    .post<CWIResponse>('/api/cwi', {
      data: payload,
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    .catch(() => undefined);
}
