import { request } from '@/lib/request';

export function requestBridge(data: {
  user_id: string;
  user_address: string;
  user_network: string;
  target_address: string;
  target_network: string;
  amount_in: string;
  deadline: number;
  sig: string;
  request_id: string;
  extra?: {
    user_original_address?: string;
    tx_hash?: string;
  };
  bridge?: string;
}) {
  return request.post<{
    transaction_id: string;
    debridge_order_tx_hash?: string;
    status: 'pending' | 'received' | 'paid' | 'completed';
    message: string;
    paid: string;
    payable: string;
    receivable: string;
    received: string;
  }>(`${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/bridge`, {
    data,
    noToast: true,
  });
}

export function fetchBridgeStatus(transactionId: string) {
  return request.get<{
    transaction_id: string;
    // status: 'pending' | 'received' | 'paid' | 'completed' | 'received_error';
    pay_status: 'pending' | 'processing' | 'confirmed' | 'error';
    message: string;
    paid: string;
    payable: string;
    receivable: string;
    received: string;
    details?: { status: 'pending' | 'processing' | 'confirmed' | 'error' };
  }>(
    `${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/read/bridge/${transactionId}`,
    {
      noToast: true,
    },
  );
}

export function fetchBridgeInfo() {
  return request.get<{
    master_address_evm: string;
    master_address_solana: string;
  }>(`${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/bridge/info`);
}

export function fetchEstimateBridgeTime() {
  return request.get<{
    eta: number;
  }>(`${process.env.NEXT_PUBLIC_BRIDGE_BASE_URL}/bridge/eta`); // eta: Waiting time
}
