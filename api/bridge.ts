import { request } from '@/lib/request';

export type RequestBridgePayload = {
  user_id: string;
  src_address: string;
  src_network: string;
  dst_address: string;
  dst_network: string;
  src_amount: string;
  deadline: number;
  sig: string;
  request_id: string;
  extra?: {
    user_original_address?: string;
    tx_hash?: string;
  };
  bridge?: string;
};

export type BridgeStatus = {
  user_id?: string;
  transaction_id: string;
  src_address?: string;
  src_network?: string;
  dst_address?: string;
  dst_network?: string;
  src_status?: 'pending' | 'processing' | 'confirmed' | 'error' | string;
  dst_status?: 'pending' | 'processing' | 'confirmed' | 'error' | string;
  message: string;
  src_amount?: string;
  dst_amount?: string;
  src_received?: string;
  dst_paid?: string;
  eta?: number;
  debridge_order_tx_hash?: string;
  details?: {
    id: string;
    bridge: string;
    status: 'pending' | 'processing' | 'completed' | 'error';
    attempts: number;
    last_error?: string | null;
    last_attempt_at?: string;
    next_retry_at?: string | null;
    metadata?: {
      sig?: string;
      mode?: string;
      paid?: string;
      extra?: { user_original_address?: string | null };
      price?: string;
      payable?: string;
      user_id?: string;
      dst_paid?: string;
      received?: string;
      dst_amount?: string;
      dst_status?: string;
      pay_status?: string;
      receivable?: string;
      src_amount?: string;
      src_status?: string;
      dst_address?: string;
      dst_network?: string;
      src_address?: string;
      src_network?: string;
      src_received?: string;
      user_address?: string;
      user_network?: string;
      receive_status?: string;
      target_address?: string;
      target_network?: string;
      user_original_address?: string | null;
    };
    created_at?: string;
    updated_at?: string;
  };
};

export function requestBridge(data: RequestBridgePayload) {
  return request.post<BridgeStatus>(
    `${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/v2/bridge`,
    {
      data,
      noToast: true,
    },
  );
}

export function fetchBridgeStatus(transactionId: string) {
  return request.get<BridgeStatus>(
    `${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/v2/read/bridge/${transactionId}`,
    {
      noToast: true,
    },
  );
}

export function fetchBridgeInfo() {
  return request.get<{
    master_address_evm: string;
    master_address_solana: string;
  }>(`${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/v2/bridge/info`);
}

export function fetchEstimateBridgeTime() {
  return request.get<{
    eta: number;
  }>(`${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/v2/bridge/eta`); // eta: Waiting time
}
