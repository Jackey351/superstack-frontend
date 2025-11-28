import { request } from '@/lib/request';
import { AxiosError } from 'axios';

export function createSpotTrade(params: {
  walletAddress: string;
  serializedTransaction: string; // base64 encoded signed transaction
}) {
  return request.post<{
    walletAddress: string;
    signature: string;
    error: string | null;
  }>('/api/transaction/send', {
    data: params,
    noToast: true,
  });
}

export function createHyperEVMTrade(params: {
  walletAddress: string;
  serializedTransaction: string;
  trade_details: {
    token_address: string;
    token_amount: string;
    token_decimals: number;
    base_amount: string;
    is_buy: boolean;
    token_symbol: string;
    token_name: string;
  };
}) {
  return request.post<{
    tx_hash: string;
    error: string | null;
  }>('/api/hyperevm/transaction/send', {
    data: params,
    noToast: true,
  });
}

export interface SpotTradeStatus {
  signature: string;
  status: 'Pending' | 'Success' | 'Failed' | 'Expired';
  error: string | null;
}
export async function fetchSpotTradeStatus(params: { signature: string }) {
  let res: SpotTradeStatus = {
    signature: params.signature,
    status: 'Pending',
    error: null,
  };
  while (res.status === 'Pending') {
    res = await request.get<SpotTradeStatus>(
      `/api/transaction/status/${params.signature}`,
      {
        noToast: true,
      },
    );
    if (res.error) {
      throw new Error(res.error);
    }
    if (res.status === 'Pending') {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return res;
}

export interface SpotTradeStatus {
  signature: string;
  status: 'Pending' | 'Success' | 'Failed' | 'Expired';
  error: string | null;
}
export async function fetchHyperEVMTradeStatus(params: { signature: string }) {
  let res: SpotTradeStatus = {
    signature: params.signature,
    status: 'Pending',
    error: null,
  };
  while (res.status === 'Pending') {
    res = await request.get<SpotTradeStatus>(
      `/api/hyperevm/transaction/status/${params.signature}`,
      {
        noToast: true,
      },
    );
    if (res.error) {
      throw new Error(res.error);
    }
    if (res.status === 'Pending') {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return res;
}

export function checkSolToHLExchangeStatus(params: {
  from_chain_tx_hash: string;
}) {
  return request
    .get<{
      status: 'pending' | 'success' | 'failed';
      error: string | undefined;
    }>(
      `${process.env.NEXT_PUBLIC_BRIDGE_AGGREGATOR_BASE_URL}/transaction/status`,
      {
        params,
      },
    )
    .catch((err) => {
      if (err instanceof AxiosError && err.response?.status === 404) {
        return {
          status: 'pending',
          error: undefined,
        };
      }
      return {
        status: 'failed',
        error: err?.message,
      };
    });
}

export interface RelayQuoteResponse {
  requestId: string;
  inDecimal: number;
  outDecimal: number;
  amountIn: string;
  totalEstimatedAmountOut: string;
  minAmountOutWithSlippage: string;
  status: number;
  solveTime: number;
  edgesUsed: number;
  flow_groups: Array<{
    fromToken: string;
    total_flow: number;
    edges: Array<{
      pool_id: string;
      to_token: string;
      flow_in: number;
      flow_out: number;
      flow_ratio: number;
    }>;
  }>;
  token_decimals: Record<string, number>;
  total_flow_in: number;
  total_flow_out: number;
  insufficient_liquidity: boolean;
}
export function fetchRelayQuote(data: {
  fromToken: string;
  toToken: string;
  amount: string;
  slippage: number;
  fee_bps: number;
}) {
  return request.post<RelayQuoteResponse>(
    `${process.env.NEXT_PUBLIC_RELAY_API_BASE_URL}/api/v1/quote-new`,
    {
      data: {
        ...data,
        // protocols: {
        //   meteora: 'meteora_dlmm',
        //   pumpfun: 'pump_amm',
        //   pumpswap: 'pump_amm',
        // }[data.protocols],
      },
      noToast: true,
    },
  );
}

export function fetchRelaySwap(data: {
  requestId: string;
  userWalletAddress: string;
  returnTransaction: true;
  maxPriorityLamports: number;
  maxGasLamports: number;
}) {
  return request.post<{
    success: boolean;
    swapTransaction: string;
    requestId: string;
    timestamp: number;
    workerId: number;
    error: string | null;
  }>(`${process.env.NEXT_PUBLIC_RELAY_API_BASE_URL}/api/v1/swap`, {
    data,
    noToast: true,
  });
}
