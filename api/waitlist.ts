import { request } from '@/lib/request';

export type FormPair = [string, string];

export interface WaitlistResponse {
  wallet: string;
  feature: string;
  bindWallet?: string | null;
  bindTelegram?: string | null;
  formData: FormPair[];
  status: 0 | 1; // 0: pending, 1: approved
  createdAt: number; // unix seconds
  updatedAt: number; // unix seconds
  // Dashboard-only realtime fields (may be null)
  pnl30d?: number | null;
  maxDrawdown30d?: number | null;
}

export interface CreateWaitlistRequest {
  feature: string;
  bind_wallet?: string; // optional
  bind_telegram?: string; // optional
  form_data?: FormPair[];
}

export interface UpdateStatusRequest {
  wallet: string;
  feature: string;
  status: 0 | 1;
}

export function createOrUpdateWaitlist(
  walletAddress: string,
  data: CreateWaitlistRequest,
) {
  return request.post<WaitlistResponse>('/api/waitlist/create', {
    data,
    xWalletAddress: walletAddress,
  });
}

export function fetchMyWaitlist(walletAddress: string) {
  return request.get<WaitlistResponse[]>('/api/waitlist/my', {
    xWalletAddress: walletAddress,
  });
}
