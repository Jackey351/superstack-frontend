// debridge.ts or some service file

import { request } from '@/lib/request';

const DLN_BASE = 'https://dln.debridge.finance/v1.0';

export interface DlnOrder {
  orderId: string;
  status: 'Pending' | 'Fulfilled' | 'Expired' | 'Cancelled' | string;
  externalCallState: 'NoExtCall' | string;
  orderStruct: OrderStruct;
}

export interface OrderStruct {
  makerOrderNonce: number;
  makerSrc: string;
  giveOffer: Offer;
  receiverDst: string;
  takeOffer: Offer;
  givePatchAuthoritySrc: string;
  orderAuthorityAddressDst: string;
  allowedTakerDst: string;
  allowedCancelBeneficiarySrc: string | null;
  externalCall: null;
}

export interface Offer {
  chainId: number;
  tokenAddress: string;
  amount: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createDlnOrderTx(params: Record<string, any>) {
  const payload = await request.get(
    `${DLN_BASE}/dln/order/create-tx?${new URLSearchParams(params).toString()}`,
  );
  return payload;
}

export async function getDlnOrderDetail(orderId: string) {
  const res = await request.get<DlnOrder>(
    `${DLN_BASE}/dln/order/${encodeURIComponent(orderId)}`,
  );
  return res;
}
