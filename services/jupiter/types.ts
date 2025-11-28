export interface CreateOrderParams {
  inputMint: string;
  outputMint: string;
  maker: string;
  payer: string;
  params: {
    makingAmount: string;
    takingAmount: string;
    expiredAt?: number;
    feeBps?: string;
  };
  computeUnitPrice?: string | number;
  feeAccount?: string;
  wrapAndUnwrapSol?: boolean;
  requestId?: string;
}

export interface CreateOrderResponse {
  order: string;
  transaction: string;
  requestId: string;
}

export interface ExecuteOrderParams {
  signedTransaction: string;
  requestId: string;
}

export interface ExecuteOrderResponse {
  status: string;
  signature: string;
}

export interface CancelOrderParams {
  maker: string;
  order: string;
  computeUnitPrice?: string;
}

export interface CancelOrderResponse {
  transaction: string;
  requestId: string;
}

export interface CancelOrdersParams {
  maker: string;
  computeUnitPrice?: string;
  orderIds: string[];
}

export interface CancelOrdersResponse {
  transactions: string[];
  requestId: string;
}

export interface GetTriggerOrdersParams {
  user: string;
  computeUnitPrice?: string;
  orderStatus: 'active' | 'history';
  page?: number;
  includeFailedTx?: boolean;
}

export interface TriggerOrder {
  userPubkey: string;
  orderKey: string;
  inputMint: string;
  outputMint: string;
  makingAmount: string;
  takingAmount: string;
  remainingMakingAmount: string;
  remainingTakingAmount: string;
  rawMakingAmount: string;
  rawTakingAmount: string;
  rawRemainingMakingAmount: string;
  rawRemainingTakingAmount: string;
  createdAt: string;
  updatedAt: string;
  expiredAt?: number;
  status: string;
  openTx: string;
  closeTx: string;
  programVersion: string;
  trades: Trade[];
}

export interface Trade {
  orderKey: string;
  keeper: string;
  inputMint: string;
  outputMint: string;
  inputAmount: string;
  outputAmount: string;
  rawInputAmount: string;
  rawOutputAmount: string;
  feeMint: string;
  feeAmount: string;
  rawFeeAmount: string;
  txId: string;
  confirmedAt: string;
  action: string;
}

export interface GetTriggerOrdersResponse {
  orders: TriggerOrder[];
  total: number;
}

export interface GetTriggerOrdersResponse {
  orders: TriggerOrder[];
  page: number;
  totalItems: number;
  totalPages: number;
  total: number;
  user: string;
}

export interface GetSwapTradeResponse {
  histories: SwapTrade[];
  hasMoreData: boolean;
}

export interface SwapTrade {
  txHash: string;
  blockTime: Date;
  inputMint: string;
  inputAmount: number;
  outputMint: string;
  outputAmount: number;
  rate: number;
  timestamp: number;
  action: string;
  platform: string;
}

export interface JupPosition {
  totalBuy: number;
  totalBuyCostInSol: number;
  totalSell: number;
  totalSellGainInSol: number;
  tokenMint: string;
}
