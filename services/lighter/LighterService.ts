import { getAddress } from 'viem';
import {
  AccountInfo,
  AccountMetadata,
  BridgeStatus,
  CreateIntentAddressParams,
  LighterFunding,
  LighterOrder,
  LighterTrade,
  OrderBookDetail,
} from './types';
import { isHyperliquidTestnet } from '@/constants';
import { Deposit, Order, Transfer, Withdraw } from '@/api/activity';
import { WalletClient } from 'superstack-wallet-sdk';
// import { requestLighterAuth } from '@/api/lighter';

export class LighterService {
  private basePath = isHyperliquidTestnet()
    ? 'https://testnet.zklighter.elliot.ai'
    : 'https://mainnet.zklighter.elliot.ai';

  private auth = new Map<
    number | string,
    { token: string; expiresAt: number }
  >();
  private wallet?: WalletClient;

  constructor() {}

  public setWallet(wallet?: WalletClient): void {
    this.wallet = wallet;
  }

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

  async getOrderHistory(params: {
    account_index: number;
    limit: number;
    cursor?: string;
  }): Promise<{ orders: LighterOrder[]; next_cursor?: string; code: number }> {
    const query = new URLSearchParams();
    query.set('account_index', String(params.account_index));
    query.set('limit', String(params.limit));
    query.set('ask_filter', '-1');
    query.set(
      'auth',
      (await this.getAuthToken(params.account_index))?.auth ?? '',
    );
    if (params.cursor) {
      query.set('cursor', params.cursor);
    }
    const response = await fetch(
      `${this.basePath}/api/v1/accountInactiveOrders?${query.toString()}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get order history');
    }

    const json = await response.json();
    return json;
  }

  async getTradeHistory(params: {
    account_index: number;
    limit: number;
    cursor?: string;
  }): Promise<{ trades: LighterTrade[]; next_cursor?: string; code: number }> {
    const query = new URLSearchParams();
    query.set('account_index', String(params.account_index));
    query.set('limit', String(params.limit));
    query.set('ask_filter', '-1');
    query.set('sort_by', 'timestamp');
    query.set('sort_dir', 'desc');
    query.set('role', 'all');
    query.set('type', 'all');
    query.set('aggregate', 'false');
    query.set(
      'auth',
      (await this.getAuthToken(params.account_index))?.auth ?? '',
    );
    if (params.cursor) {
      query.set('cursor', params.cursor);
    }
    const response = await fetch(
      `${this.basePath}/api/v1/trades?${query.toString()}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get trade history');
    }

    const json = await response.json();
    return json;
  }

  async getFundingHistory(params: {
    account_index: number;
    limit: number;
    cursor?: string;
  }): Promise<{
    position_fundings: LighterFunding[];
    next_cursor?: string;
    code: number;
  }> {
    const query = new URLSearchParams();
    query.set('account_index', String(params.account_index));
    query.set('limit', String(params.limit));
    query.set('side', 'all');
    query.set(
      'auth',
      (await this.getAuthToken(params.account_index))?.auth ?? '',
    );
    if (params.cursor) {
      query.set('cursor', params.cursor);
    }
    const response = await fetch(
      `${this.basePath}/api/v1/positionFunding?${query.toString()}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get funding history');
    }

    const json = await response.json();
    return json;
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
      `${this.basePath}/api/v1/createIntentAddress`,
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
    // l1_address = getAddress(l1_address);
    const response = await fetch(
      `${this.basePath}/api/v1/bridges?l1_address=${l1_address}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get bridge status');
    }

    const json = await response.json();
    return json.bridges;
  }

  async getAccountList(
    value: string,
    by = 'l1_address' as 'l1_address' | 'index',
  ): Promise<AccountInfo[]> {
    if (by === 'l1_address') {
      value = getAddress(value);
    }
    const response = await fetch(
      `${this.basePath}/api/v1/account?by=${by}&value=${value}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get account list');
    }

    const json = await response.json();
    return json.accounts;
  }

  async getAccountMetadata(
    value: string,
    by = 'l1_address' as 'l1_address' | 'index',
  ): Promise<AccountMetadata[]> {
    if (by === 'l1_address') {
      value = getAddress(value);
    }
    const response = await fetch(
      `${this.basePath}/api/v1/accountMetadata?by=${by}&value=${value}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get account metadata');
    }

    const json = await response.json();
    return json.account_metadatas;
  }

  async accountMetadata(params: {
    l1_address: string;
    account_index: number;
  }): Promise<AccountMetadata[] | undefined> {
    try {
      const auth = (await this.getAuthToken(params.account_index))?.auth ?? '';
      const response = await fetch(
        `${this.basePath}/api/v1/accountMetadata?by=l1_address&value=${getAddress(params.l1_address)}`,
        { headers: { authorization: auth } },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get account metadata');
      }

      const json = await response.json();
      return json.account_metadatas;
    } catch (error) {
      console.error('Failed to get account metadata:', error);
    }
  }

  async setAccountMetadata(params: {
    master_account_index: number;
    target_account_index: number;
    api_key_index: number;
    metadata: { name: string; description: string };
  }): Promise<AccountMetadata[] | undefined> {
    try {
      const authRes = await this.getAuthToken(params.master_account_index);
      const body = new URLSearchParams();
      body.set('master_account_index', String(params.master_account_index));
      body.set('target_account_index', String(params.target_account_index));
      body.set('api_key_index', String(params.api_key_index));
      body.set('metadata', JSON.stringify(params.metadata));

      const response = await fetch(
        `${this.basePath}/api/v1/setAccountMetadata`,
        {
          method: 'POST',
          headers: {
            authorization: authRes?.auth ?? '',
          },
          body: body.toString(),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to set account metadata');
      }

      const json = await response.json();
      return json.account_metadatas;
    } catch (error) {
      console.error('Failed to set account metadata:', error);
    }
  }

  async sendTx(params: { tx_type: number; tx_info: string }): Promise<string> {
    const formData = new FormData();
    formData.append('tx_type', String(params.tx_type));
    formData.append('tx_info', params.tx_info);

    const response = await fetch(`${this.basePath}/api/v1/sendTx`, {
      method: 'POST',
      body: formData,
    });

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
      `${this.basePath}/api/v1/nextNonce?account_index=${params.account_index}&api_key_index=${params.api_key_index}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get next nonce');
    }

    const json = await response.json();
    return json.nonce;
  }

  async points(account_index: number): Promise<number> {
    const auth = (await this.getAuthToken(account_index))?.auth ?? '';
    const response = await fetch(
      `${this.basePath}/api/v1/referral/points?account_index=${account_index}`,
      { headers: { authorization: auth } },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get points');
    }

    const json = await response.json();
    return json.user_total_points;
  }

  async getAuthToken(account_index: number): Promise<
    | {
        auth: string;
        expiresAt: number;
      }
    | undefined
  > {
    try {
      if (!this.wallet) {
        return;
      }
      const auth = this.auth.get(account_index);
      const expiresInMs = 60 * 60 * 1000;
      if (auth && expiresInMs + Date.now() < auth.expiresAt) {
        return {
          auth: auth.token,
          expiresAt: auth.expiresAt,
        };
      }
      const authInfo = await this.wallet.lighterAuth({
        lighter_account_index: account_index,
        expires_in_ms: expiresInMs,
      });
      this.auth.set(account_index, {
        token: authInfo.auth,
        expiresAt: authInfo.expires_at,
      });
      return {
        auth: authInfo.auth,
        expiresAt: authInfo.expires_at,
      };
    } catch (error) {
      console.error('Failed to initialize auth:', error);
    }
  }

  async accountInactiveOrders(account_index: number): Promise<Order[]> {
    const auth = (await this.getAuthToken(account_index))?.auth ?? '';
    const response = await fetch(
      `${this.basePath}/api/v1/accountInactiveOrders?account_index=${account_index}&ask_filter=-1&limit=100`,
      { headers: { authorization: auth, PreferAuthServer: 'true' } },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get account inactive orders');
    }

    const json = await response.json();
    return json.orders;
  }

  async depositHistory(params: {
    l1_address: string;
    account_index: number;
  }): Promise<Deposit[]> {
    const auth = (await this.getAuthToken(params.account_index))?.auth ?? '';
    const response = await fetch(
      `${this.basePath}/api/v1/deposit/history?account_index=${params.account_index}&l1_address=${getAddress(params.l1_address)}&filter=all`,
      { headers: { authorization: auth, PreferAuthServer: 'true' } },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get deposit history');
    }

    const json = await response.json();
    return json.deposits;
  }

  async withdrawHistory(account_index: number): Promise<Withdraw[]> {
    const auth = (await this.getAuthToken(account_index))?.auth ?? '';
    const response = await fetch(
      `${this.basePath}/api/v1/withdraw/history?account_index=${account_index}`,
      { headers: { authorization: auth, PreferAuthServer: 'true' } },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get withdraw history');
    }

    const json = await response.json();
    return json.withdraws;
  }

  async transferHistory(account_index: number): Promise<Transfer[]> {
    const auth = (await this.getAuthToken(account_index))?.auth ?? '';
    const response = await fetch(
      `${this.basePath}/api/v1/transfer/history?account_index=${account_index}`,
      { headers: { authorization: auth, PreferAuthServer: 'true' } },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get transfer history');
    }

    const json = await response.json();
    return json.transfers;
  }

  async getPnlChartData(params: {
    by: 'index' | 'l1_address';
    value: string | number;
    resolution: string;
    start_timestamp?: number;
    end_timestamp?: number;
    count_back?: number;
    ignore_transfers?: boolean;
  }): Promise<{
    pnl: Array<{
      timestamp: number;
      trade_pnl: number;
      pool_pnl?: number;
    }>;
  }> {
    const query = new URLSearchParams();
    query.set('by', params.by);
    query.set('value', String(params.value));
    query.set('resolution', params.resolution);
    if (params.start_timestamp !== undefined) {
      query.set('start_timestamp', String(params.start_timestamp));
    }
    if (params.end_timestamp !== undefined) {
      query.set('end_timestamp', String(params.end_timestamp));
    }
    if (params.count_back !== undefined) {
      query.set('count_back', String(params.count_back));
    }
    if (params.ignore_transfers !== undefined) {
      query.set('ignore_transfers', String(params.ignore_transfers));
    }

    const response = await fetch(
      `${this.basePath}/api/v1/pnl?${query.toString()}`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get pnl');
    }

    const json = await response.json();
    return json;
  }
}
