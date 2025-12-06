import {
  HttpTransport,
  WebSocketTransport,
  InfoClient,
  ExchangeClient,
  SubscriptionClient,
  L2BookParameters,
  AllMidsWsEvent,
  L2BookWsEvent,
  UserFillsWsEvent,
  CandleWsEvent,
  UserNonFundingLedgerUpdatesWsEvent,
  TradesWsEvent,
  ActiveAssetCtxWsEvent,
  WebData2WsEvent,
  OrderUpdatesWsEvent,
  SpotMetaResponse,
  SpotMetaAndAssetCtxsResponse,
  WebData3WsEvent,
} from '@nktkas/hyperliquid';
import { TradingViewService } from './tradingViewService';
import { OrderService } from './orderService';
import { HyperliquidServiceOptions } from './types';
import * as clique from 'superstack-wallet-sdk';
// import { toast } from 'sonner';
// import { throttle } from 'lodash-es';

// let rateLimitErrorToastId: string | number | null = null;

export class HyperliquidService {
  private httpTransport: HttpTransport;
  private wsTransport: WebSocketTransport;
  private options: HyperliquidServiceOptions;

  public infoClient: InfoClient;
  public exchangeClient: ExchangeClient | null = null;
  public subscriptionClient: SubscriptionClient;

  public tradingView: TradingViewService;
  public orders: OrderService;

  constructor(options: HyperliquidServiceOptions = {}) {
    this.options = {
      isTestnet: options.isTestnet ?? false,
      ...options,
    };

    // Initialize transports
    this.httpTransport = new HttpTransport({
      isTestnet: this.options.isTestnet,
      // onResponse: (response) => {
      //   try {
      //     function showRateLimitErrorToast(response: Response) {
      //       if (response.status === 429) {
      //         if (rateLimitErrorToastId) {
      //           toast.error('Rate limit reached. Try again in a moment', {
      //             id: rateLimitErrorToastId,
      //           });
      //         } else {
      //           rateLimitErrorToastId = toast.error(
      //             'Rate limit reached. Try again in a moment',
      //           );
      //         }
      //       }
      //     }
      //     throttle(showRateLimitErrorToast, 1000)(response);
      //   } catch (error) {
      //     console.error(error);
      //   }
      // },
    });

    this.wsTransport = new WebSocketTransport({
      url: this.options.isTestnet
        ? 'wss://api.hyperliquid-testnet.xyz/ws'
        : 'wss://api.hyperliquid.xyz/ws',
      isTestnet: this.options.isTestnet,
    });

    // Initialize clients
    this.infoClient = new InfoClient({ transport: this.httpTransport });
    this.subscriptionClient = new SubscriptionClient({
      transport: this.wsTransport,
    });

    // Initialize wallet client if wallet is provided
    if (this.options.wallet) {
      this.exchangeClient = new ExchangeClient({
        wallet: {
          signTypedData: this.options.wallet.viemSignerAdapter().signTypedData,
          address: this.options.wallet.ethereumAddress! as `0x${string}`,
        },
        transport: this.httpTransport,
      });
    }

    // Initialize services
    this.tradingView = new TradingViewService(this.infoClient);
    this.orders = new OrderService(this.infoClient, this.exchangeClient);
  }

  public getInfoClient(): InfoClient {
    return this.infoClient;
  }

  public getExchangeClient(): ExchangeClient | null {
    return this.exchangeClient;
  }

  public getSubscriptionClient(): SubscriptionClient {
    return this.subscriptionClient;
  }

  public setWallet(wallet?: clique.WalletClient): void {
    if (!wallet) {
      this.options.wallet = undefined;
      this.exchangeClient = null;
      this.orders.updateWalletClient(null);
      return;
    }

    this.options.wallet = wallet;
    this.exchangeClient = new ExchangeClient({
      wallet: {
        signTypedData: wallet.viemSignerAdapter().signTypedData,
        address: wallet.ethereumAddress! as `0x${string}`,
      },
      transport: this.httpTransport,
    });

    this.orders.updateWalletClient(this.exchangeClient);
  }

  // Subscribe to all mids
  public async subscribeToAllMids(callback: (data: AllMidsWsEvent) => void) {
    return await this.subscriptionClient.allMids(callback);
  }

  // Subscribe to market data updates
  public async subscribeToL2Book(
    params: L2BookParameters,
    callback: (data: L2BookWsEvent) => void,
  ) {
    return await this.subscriptionClient.l2Book(params, callback);
  }

  // Subscribe to user fills
  public async subscribeToUserFills(
    user: `0x${string}`,
    callback: (data: UserFillsWsEvent) => void,
  ) {
    return await this.subscriptionClient.userFills({ user }, callback);
  }

  // Subscribe to candle updates
  public async subscribeToCandles(
    coin: string,
    interval:
      | '1m'
      | '3m'
      | '5m'
      | '15m'
      | '30m'
      | '1h'
      | '2h'
      | '4h'
      | '8h'
      | '12h'
      | '1d'
      | '3d'
      | '1w'
      | '1M',
    callback: (data: CandleWsEvent) => void,
  ) {
    return await this.subscriptionClient.candle({ coin, interval }, callback);
  }

  // Subscribe to user's non-funding ledger updates
  public async subscribeToUserNonFundingLedgerUpdates(
    user: `0x${string}`,
    callback: (data: UserNonFundingLedgerUpdatesWsEvent) => void,
  ) {
    return await this.subscriptionClient.userNonFundingLedgerUpdates(
      { user },
      callback,
    );
  }

  // Subscribe to trades
  public async subscribeToTrades(
    coin: string,
    callback: (data: TradesWsEvent) => void,
  ) {
    return await this.subscriptionClient.trades({ coin }, callback);
  }

  // Subscribe to active asset context
  public async subscribeToActiveAssetCtx(
    coin: string,
    callback: (data: ActiveAssetCtxWsEvent) => void,
  ) {
    return await this.subscriptionClient.activeAssetCtx({ coin }, callback);
  }

  // Subscribe to web data 2 (meta info) for a user
  public async subscribeToWebData2(
    user: `0x${string}`,
    callback: (data: WebData2WsEvent) => void,
  ) {
    return await this.subscriptionClient.webData2({ user }, callback);
  }

  public async subscribeToWebData3(
    user: `0x${string}`,
    callback: (data: WebData3WsEvent) => void,
  ) {
    return await this.subscriptionClient.webData3({ user }, callback);
  }

  // Helper to get asset metadata
  public async getMarketMeta(params?: { dex?: string }) {
    return await this.infoClient.metaAndAssetCtxs(params);
  }

  // Get user open orders
  public async getUserOpenOrders(user: `0x${string}`) {
    return await this.infoClient.frontendOpenOrders({ user });
  }

  public async subscribeToOrderUpdates(
    user: `0x${string}`,
    callback: (data: OrderUpdatesWsEvent) => void,
  ) {
    return await this.subscriptionClient.orderUpdates({ user }, callback);
  }

  // Get user fills by time
  public async getUserFillsByTime(
    user: `0x${string}`,
    startTime: number,
    endTime?: number,
  ) {
    return await this.infoClient.userFillsByTime({ user, startTime, endTime });
  }

  // Get user's portfolio
  public async getUserPortfolio(user: `0x${string}`) {
    return await this.infoClient.portfolio({ user });
  }

  // Get user account information
  public async getUserAccountInfo() {
    const user = this.options.wallet?.ethereumAddress;
    if (!user) {
      return null;
    }
    return await this.infoClient.clearinghouseState({
      user: user as `0x${string}`,
    });
  }

  // Get funding rates for a specific coin
  public async getFundingRates(
    coin: string,
    startTime: number,
    endTime?: number,
  ) {
    return await this.infoClient.fundingHistory({ coin, startTime, endTime });
  }

  public async getHistoricalOrders(user: `0x${string}`) {
    return await this.infoClient.historicalOrders({ user });
  }

  ///////////////////////
  // SPOT
  ///////////////////////

  public async getSpotMarketMeta(): Promise<
    SpotMetaResponse & {
      assetCtxs: SpotMetaAndAssetCtxsResponse[1];
    }
  > {
    const spotMetaAndAssetCtxs = await this.infoClient.spotMetaAndAssetCtxs();

    // Transform the API response into SpotMarket[] format
    // spotMetaAndAssetCtxs should be a tuple [SpotMeta, SpotAssetCtx[]]
    const [{ universe, tokens }, assetCtxs] = spotMetaAndAssetCtxs;

    return { universe, tokens, assetCtxs };
  }

  public async getSpotPositions(user: `0x${string}`) {
    return await this.infoClient.spotClearinghouseState({ user });
  }

  public async getUserNonFundingLedger(
    params: Parameters<InfoClient['userNonFundingLedgerUpdates']>[0],
  ) {
    return await this.infoClient.userNonFundingLedgerUpdates(params);
  }
}
