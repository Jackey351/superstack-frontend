import { getAddress } from 'viem';
import {
  AccountInfo,
  BridgeStatus,
  CreateIntentAddressParams,
  OrderBookDetail,
} from './types';
import { isHyperliquidTestnet } from '@/constants';

export class LighterService {
  private basePath = isHyperliquidTestnet()
    ? 'https://testnet.zklighter.elliot.ai'
    : 'https://mainnet.zklighter.elliot.ai';
  constructor() {}

  async getOrderBooks() {
    const response = await fetch(`${this.basePath}/api/v1/orderBooks`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get orderbooks');
    }

    const json = await response.json();
    return json;
  }

  async getOrderBookDetails(): Promise<OrderBookDetail[]> {
    const response = await fetch(`${this.basePath}/api/v1/orderBookDetails`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get orderbook details');
    }

    const json = await response.json();
    return json.order_book_details;
  }

  async createIntentAddress(
    params: CreateIntentAddressParams,
  ): Promise<string> {
    const body = new URLSearchParams();
    body.set('chain_id', String(params.chain_id));
    body.set('from_addr', String(params.from_addr));
    body.set('amount', String(params.amount));
    body.set('is_external_deposit', String(true));

    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/createIntentAddress`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      },
    );

    if (!response.ok) {
      let errMsg = `Failed to create intent address (status ${response.status})`;
      try {
        const errJson = await response.json();
        errMsg = errJson.error || errJson.message || JSON.stringify(errJson);
      } catch {}
      throw new Error(errMsg);
    }

    const json = await response.json();
    return json.intent_address;
  }

  async getBridgeStatus(l1_address: string): Promise<BridgeStatus[]> {
    l1_address = getAddress(l1_address);
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/bridges?l1_address=${l1_address}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get bridge status');
    }

    const json = await response.json();
    return json.bridges;
  }

  async getAccountInfo(l1_address: string): Promise<AccountInfo> {
    l1_address = getAddress(l1_address);
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/account?by=l1_address&value=${l1_address}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get bridge status');
    }

    const json = await response.json();
    return json.accounts[0];
  }

  async sendTx(params: { tx_type: number; tx_info: string }): Promise<string> {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/sendTx`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send Tx');
    }

    const json = await response.json();
    return json.tx_hash;
  }

  async nextNonce(params: {
    account_index: number;
    api_key_index: number;
  }): Promise<number> {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/nextNonce?account_index=${params.account_index}&api_key_index=${params.api_key_index}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get next nonce');
    }

    const json = await response.json();
    return json.nonce;
  }

  async points(params: {
    account_index: number;
    auth: string;
  }): Promise<number> {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/referral/points?account_index=${params.account_index}&auth=${params.auth}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get points');
    }

    const json = await response.json();
    return json.referrals[0].total_points;
  }
}
