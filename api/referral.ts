import { request } from '@/lib/request';

export interface ReferralCode {
  code: string;
  created_at: number;
  used_at: number | null;
  status: string;
}

export interface ReferralStats {
  total_invites: number;
  unclaimed_rewards_usd: string;
  claimed_rewards_usd: string;
}

export interface ReferralNetwork {
  network: ReferralNetworkItem[];
  total_network_size: number;
}

export interface ReferralNetworkItem {
  parent_wallet: string;
  child_wallet: string;
  level: number;
  created_at: number; // 10-digit timestamp
}

export interface ClaimRewardResponse {
  status: 'success' | 'error';
  amount_claimed?: number;
  amount_claimed_str?: string;
  tx_hash?: string;
  message?: string;
}

// Reflink API types
export interface ReflinkResponse {
  code: string | null;
}

export interface ReflinkCheckResponse {
  available: boolean;
}

export interface ReflinkCreateRequest {
  wallet_address: string;
  code: string;
}

export interface ReflinkCreateResponse {
  code: string;
}

export interface ReflinkErrorResponse {
  error: string;
}

export interface ReflinkBindRequest {
  wallet_address: string;
  code: string;
}

export interface ReflinkBindResponse {
  success: boolean;
  already_exists?: boolean;
}

// Points API types
export interface PointsQueryParams {
  period?: '7d';
  trading_type?: 'perps';
}

export interface PointsSummaryResponse {
  wallet_address: string;
  query_params: {
    type: string | null;
    period: string;
    trading_type: string;
    include_referral: boolean;
    include_adjustment: boolean | null;
  };
  summary: {
    wallet_address: string;
    total_points: string;
    trading_points: string;
    referral_points: string;
    multiplier_points: string;
    adjustment_points: string;
    trading_breakdown: {
      spot_volume_usd: string;
      perps_volume_usd: string;
      spot_points: string;
      perps_points: string;
    };
  };
  timestamp: number;
}

export function fetchReferralCode(params: { wallet_address: string }) {
  return request.get<ReferralCode[]>('/api/referral/code', { params });
}

export function updateReferralCode(data: {
  wallet_address: string;
  custom_code?: string;
}) {
  return request.post<ReferralCode>('/api/referral/code', { data });
}

export function bindReferral(data: ReflinkBindRequest) {
  return request.post<ReflinkBindResponse>('/api/referral/bind', {
    data,
    xWalletAddress: data.wallet_address,
  });
}

export function fetchReferralStats(params: { wallet_address: string }) {
  return request.get<ReferralStats>('/api/referral/stats', { params });
}

export function fetchReferralNetwork(params: { wallet_address: string }) {
  return request.get<ReferralNetwork>('/api/referral/network', { params });
}

export function claimReferralReward(data: {
  wallet_address: string;
  reward_ids?: number[];
}) {
  return request.post<ClaimRewardResponse>('/api/rewards/claim', {
    data,
  });
}

// Fetch points summary for a wallet
export function fetchPointsSummary(
  wallet_address: string,
  params?: PointsQueryParams,
) {
  return request.get<PointsSummaryResponse>(`/api/points/${wallet_address}`, {
    params,
  });
}

// Reflink API functions
export function fetchReflink(params: { wallet_address: string }) {
  return request.get<ReflinkResponse>('/api/reflink', { params });
}

export function checkReflinkAvailability(params: { code: string }) {
  return request.get<ReflinkCheckResponse>('/api/reflink/check', { params });
}

export function createReflink(data: ReflinkCreateRequest) {
  return request.post<ReflinkCreateResponse>('/api/reflink', { data });
}
