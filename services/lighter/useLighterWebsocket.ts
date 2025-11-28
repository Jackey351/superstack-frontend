/**
 * Lighter WebSocket Store
 * 管理 WebSocket 连接状态和订阅
 */

import { create } from 'zustand';
import {
  resetMarketData,
  handleWebSocketMessage,
} from './lighterMessageHandler';
import { useLighter } from './useLighter';

// Constants
const MAX_RETRY_ATTEMPTS = 10;

/**
 * Calculate reconnection delay based on retry count
 */
function getReconnectionDelay(retryCount: number): number {
  if (retryCount <= 1) return 3000;
  if (retryCount === 2) return 6000;
  if (retryCount === 3) return 10000;
  return 15000;
}

/**
 * Parse WebSocket message based on encoding type
 */
function parseWebSocketMessage(
  event: MessageEvent,
  encoding: 'json' | 'msgpack',
): unknown | null {
  try {
    switch (encoding) {
      case 'json':
        return JSON.parse(event.data as string);
      case 'msgpack':
        // MessagePack decoding would be handled here
        // For now, fallback to JSON
        return JSON.parse(event.data as string);
    }
  } catch {
    return null;
  }
}

// Types
interface AuthToken {
  token: string;
}

interface ChannelSubscription {
  retries: number;
  timeout: NodeJS.Timeout | null;
}

interface SubscribeMessage {
  type: 'subscribe';
  channel: string;
  auth?: string;
}

interface UnsubscribeMessage {
  type: 'unsubscribe';
  channel: string;
}

type ChannelMessage = SubscribeMessage | UnsubscribeMessage;

interface WebSocketMessage {
  type: string;
  channel?: string;
  session_id?: string;
  [key: string]: unknown;
}

interface WebSocketStoreState {
  marketId: number | null;
  isSpotEnabled: boolean;
  accountIndex: number;
  isAuthenticated: boolean;
  poolIndexes: number[];
  ws: WebSocket | null;
  wsLoading: boolean;
  channels: Record<string, ChannelSubscription>;
  lastPongTime: number | null;
  captureException: (error: Error, context?: unknown) => void;
  actions: {
    init: (
      url: string,
      captureException: (error: Error, context?: unknown) => void,
      notificationHandler: ((notif: unknown) => void) | undefined,
      getAuthToken: () => Promise<AuthToken | null>,
      encoding: 'json' | 'msgpack',
      server?: string,
      isSpotEnabled?: boolean,
    ) => Promise<void>;
    ping: () => void;
    forceClose: () => void;
    subscribeMarket: (marketId: number) => void;
    unsubscribeMarket: () => void;
    subscribePublicPool: (poolIndex: number) => void;
    unsubscribePublicPool: (poolIndex: number) => void;
    switchAccount: (
      accountIndex: number,
      isAuthenticated: boolean,
      onBeforeSwitch: () => Promise<void>,
      getAccountAuthToken: (accountIndex: number) => Promise<AuthToken | null>,
    ) => Promise<void>;
    subscribeChannel: (message: ChannelMessage) => void;
    markAsSubscribed: (channel: string) => void;
    unsubscribeChannel: (message: UnsubscribeMessage) => void;
    logout: () => void;
  };
}

/**
 * Lighter WebSocket Store - 使用 Zustand 创建
 */
export const useLighterWebsocket = create<WebSocketStoreState>((set, get) => ({
  marketId: null,
  isSpotEnabled: false,
  accountIndex: 0,
  isAuthenticated: false,
  poolIndexes: [],
  ws: null,
  wsLoading: false,
  channels: {},
  lastPongTime: null,
  captureException: () => '',

  actions: {
    /**
     * Initialize WebSocket connection
     */
    init: async (
      url,
      captureException,
      notificationHandler,
      getAuthToken,
      encoding,
      server,
      isSpotEnabled = false,
    ) => {
      const { actions } = get();

      // Prevent multiple connections
      if (get().ws || get().wsLoading) {
        return;
      }

      set({
        wsLoading: true,
        channels: {},
        captureException,
        isSpotEnabled,
      });

      // Get auth token if available
      const authToken = await getAuthToken();

      // Build WebSocket URL
      const wsUrl =
        url +
        `?encoding=${encoding}&readonly=true` +
        (authToken
          ? `&auth=${authToken.token}&server=auth`
          : server
            ? `&server=${server}`
            : '');

      const ws = new WebSocket(wsUrl);

      // Set binary type for msgpack
      if (encoding === 'msgpack') {
        ws.binaryType = 'arraybuffer';
      }

      // Handle connection open
      ws.onopen = () => {
        const { isSpotEnabled } = get();

        set({
          ws,
          wsLoading: false,
          lastPongTime: Date.now(),
        });

        // Subscribe to base channels
        actions.subscribeChannel(
          LighterChannelCommands.SUBSCRIBE_PERPS_MARKETS_STATS(),
        );
        actions.subscribeChannel(
          LighterChannelCommands.SUBSCRIBE_BLOCK_HEIGHT(),
        );

        if (isSpotEnabled) {
          actions.subscribeChannel(
            LighterChannelCommands.SUBSCRIBE_SPOT_MARKETS_STATS(),
          );
        }
      };

      // Handle connection close
      ws.onclose = () => {
        set({
          ws: null,
          wsLoading: false,
          accountIndex: 0,
          isAuthenticated: false,
          lastPongTime: null,
        });

        // Clear all channel timeouts
        const { channels } = get();
        Object.values(channels).forEach((subscription) => {
          if (subscription?.timeout) {
            clearTimeout(subscription.timeout);
          }
        });
      };

      // Handle incoming messages
      ws.onmessage = (event) => {
        const message = parseWebSocketMessage(event, encoding);

        if (message === null) {
          return;
        }

        // Cast to message type
        const data = message as WebSocketMessage;

        // Handle ping/pong
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }

        if (data.type === 'pong') {
          set({ lastPongTime: Date.now() });
        }

        // Mark channel as subscribed
        if (
          'channel' in data &&
          data.type?.toString().startsWith('subscribed')
        ) {
          if (
            data.type === 'subscribed/trade' ||
            data.type === 'subscribed/order_book'
          ) {
            const marketId = Number((data.channel as string).split(':')[1]);
            actions.markAsSubscribed(
              LighterChannelCommands.SUBSCRIBE_PUBLIC_MARKET_DATA(marketId)
                .channel,
            );
          } else {
            actions.markAsSubscribed(data.channel as string);
          }
        }

        // Call message handler
        handleWebSocketMessage(data, notificationHandler);
      };
    },

    /**
     * Send ping to server
     */
    ping: () => {
      const { ws } = get();
      if (ws) {
        ws.send(JSON.stringify({ type: 'ping' }));
      }
    },

    /**
     * Force close WebSocket connection
     */
    forceClose: () => {
      const { ws } = get();

      if (!ws) return;

      ws.onclose = null;
      ws.close();

      set({
        ws: null,
        wsLoading: false,
        accountIndex: 0,
        isAuthenticated: false,
        lastPongTime: null,
      });

      // Clear all channel timeouts
      const { channels } = get();
      Object.values(channels).forEach((subscription) => {
        if (subscription?.timeout) {
          clearTimeout(subscription.timeout);
        }
      });
    },

    /**
     * Subscribe to market data
     */
    subscribeMarket: (marketId) => {
      const { ws, marketId: currentMarketId, actions } = get();

      if (!ws) return;

      // Reset market data if switching markets
      if (currentMarketId !== marketId) {
        resetMarketData(marketId);
      }

      actions.subscribeChannel(
        LighterChannelCommands.SUBSCRIBE_PUBLIC_MARKET_DATA(marketId),
      );

      set({ marketId });
    },

    /**
     * Unsubscribe from market data
     */
    unsubscribeMarket: () => {
      const { ws, marketId, actions } = get();

      if (!ws || marketId === null) return;

      actions.unsubscribeChannel(
        LighterChannelCommands.UNSUBSCRIBE_PUBLIC_MARKET_DATA(marketId),
      );
    },

    /**
     * Subscribe to public pool data
     */
    subscribePublicPool: (poolIndex) => {
      const {
        poolIndexes,
        actions,
        isSpotEnabled,
        accountIndex,
        isAuthenticated,
      } = get();

      if (poolIndexes.includes(poolIndex)) {
        return;
      }

      const isOwnAccount = accountIndex === poolIndex && isAuthenticated;

      actions.subscribeChannel(
        LighterChannelCommands.SUBSCRIBE_POOL_INFO(poolIndex),
      );

      // Don't subscribe to account-specific channels if it's the user's own authenticated account
      if (!isOwnAccount) {
        actions.subscribeChannel(
          LighterChannelCommands.SUBSCRIBE_ACCOUNT_POSITIONS(poolIndex),
        );
        actions.subscribeChannel(
          LighterChannelCommands.SUBSCRIBE_ACCOUNT_TRADES(poolIndex),
        );
        actions.subscribeChannel(
          LighterChannelCommands.SUBSCRIBE_USER_STATS(poolIndex),
        );

        if (isSpotEnabled) {
          actions.subscribeChannel(
            LighterChannelCommands.SUBSCRIBE_ACCOUNT_ASSETS(poolIndex),
          );
        }
      }

      set({
        poolIndexes: [...poolIndexes, poolIndex],
      });
    },

    /**
     * Unsubscribe from public pool data
     */
    unsubscribePublicPool: (poolIndex) => {
      const {
        poolIndexes,
        actions,
        isSpotEnabled,
        accountIndex,
        isAuthenticated,
      } = get();

      if (!poolIndexes.includes(poolIndex)) {
        return;
      }

      const isOwnAccount = accountIndex === poolIndex && isAuthenticated;

      actions.unsubscribeChannel(
        LighterChannelCommands.UNSUBSCRIBE_POOL_INFO(poolIndex),
      );

      if (!isOwnAccount) {
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_POSITIONS(poolIndex),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_TRADES(poolIndex),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_USER_STATS(poolIndex),
        );

        if (isSpotEnabled) {
          actions.unsubscribeChannel(
            LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_ASSETS(poolIndex),
          );
        }
      }

      set({
        poolIndexes: poolIndexes.filter((idx) => idx !== poolIndex),
      });
    },

    /**
     * Switch to different account
     */
    switchAccount: async (
      accountIndex,
      isAuthenticated,
      onBeforeSwitch,
      getAccountAuthToken,
    ) => {
      const {
        ws,
        accountIndex: currentAccountIndex,
        isAuthenticated: currentIsAuthenticated,
        actions,
        captureException,
        isSpotEnabled,
      } = get();

      if (!ws) return;

      // Check if already on this account
      if (
        currentAccountIndex === accountIndex &&
        currentIsAuthenticated === isAuthenticated
      ) {
        return;
      }

      // Unsubscribe from old account channels
      if (currentAccountIndex) {
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_TRANSACTIONS(
            currentAccountIndex,
          ),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_ORDERS(
            currentAccountIndex,
          ),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_POSITIONS(
            currentAccountIndex,
          ),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_TRADES(
            currentAccountIndex,
          ),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_USER_STATS(currentAccountIndex),
        );
        actions.unsubscribeChannel(
          LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_NOTIFICATION(
            currentAccountIndex,
          ),
        );

        if (isSpotEnabled) {
          actions.unsubscribeChannel(
            LighterChannelCommands.UNSUBSCRIBE_ACCOUNT_ASSETS(
              currentAccountIndex,
            ),
          );
        }
      }

      // Subscribe to new account channels if authenticated
      if (accountIndex && isAuthenticated) {
        await onBeforeSwitch().then(async () => {
          try {
            const authToken = await getAccountAuthToken(accountIndex);

            if (!authToken) {
              throw new Error('Could not get auth token');
            }

            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_ACCOUNT_TRANSACTIONS(
                accountIndex,
                authToken.token,
              ),
            );
            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_ACCOUNT_ORDERS(
                accountIndex,
                authToken.token,
              ),
            );
            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_ACCOUNT_POSITIONS(
                accountIndex,
                authToken.token,
              ),
            );
            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_ACCOUNT_TRADES(
                accountIndex,
                authToken.token,
              ),
            );
            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_USER_STATS(
                accountIndex,
                authToken.token,
              ),
            );
            actions.subscribeChannel(
              LighterChannelCommands.SUBSCRIBE_ACCOUNT_NOTIFICATION(
                accountIndex,
                authToken.token,
              ),
            );

            if (isSpotEnabled) {
              actions.subscribeChannel(
                LighterChannelCommands.SUBSCRIBE_ACCOUNT_ASSETS(
                  accountIndex,
                  authToken.token,
                ),
              );
            }
          } catch (error) {
            captureException(error as Error, {
              tags: {
                accountIndex: currentAccountIndex,
                type: 'subscribe_account_channels',
              },
            });
          }
        });
      }

      set({
        accountIndex,
        isAuthenticated,
      });
    },

    /**
     * Subscribe to a channel with retry logic
     */
    subscribeChannel: (message) => {
      const { ws, channels, actions } = get();
      const { retries } = channels[message.channel] ?? { retries: 0 };

      if (!ws) return;

      // Don't retry beyond max attempts
      if (channels[message.channel] && retries >= MAX_RETRY_ATTEMPTS) {
        return;
      }

      set({
        channels: {
          ...channels,
          [message.channel]: {
            retries: retries + 1,
            timeout: setTimeout(
              () => actions.subscribeChannel(message),
              getReconnectionDelay(retries + 1),
            ),
          },
        },
      });

      ws.send(JSON.stringify(message));
    },

    /**
     * Mark a channel as successfully subscribed
     */
    markAsSubscribed: (channel) => {
      // Replace : with / for consistency
      channel = channel.replace(':', '/');

      const { channels } = get();

      // Clear retry timeout
      if (channels[channel]?.timeout) {
        clearInterval(channels[channel].timeout!);
      }

      set({
        channels: {
          ...channels,
          [channel]: {
            retries: channels[channel]?.retries ?? 1,
            timeout: null,
          },
        },
      });
    },

    /**
     * Unsubscribe from a channel
     */
    unsubscribeChannel: (message) => {
      const { ws, channels } = get();
      const { channel } = message;

      if (!ws || !channels[channel]) {
        return;
      }

      // Clear retry timeout
      if (channels[channel]?.timeout) {
        clearInterval(channels[channel].timeout!);
      }

      const newChannels = { ...channels };
      delete newChannels[channel];

      set({
        channels: newChannels,
      });

      ws.send(JSON.stringify(message));
    },

    /**
     * Logout and clear account data
     */
    logout() {
      const state = useLighter.getState();
      const accountIndex = state.accountIndex;

      // 删除当前账户数据
      useLighter.setState((draft) => {
        if (accountIndex && draft.accounts[accountIndex]) {
          delete draft.accounts[accountIndex];
        }
        draft.accountIndex = 0;
        draft.isAuthenticated = false;
      });
    },
  },
}));

/**
 * Lighter 频道命令构建器
 */
export const LighterChannelCommands = {
  SUBSCRIBE_ACCOUNT_ASSETS: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `account_all_assets/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_ASSETS: (accountIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `account_all_assets/${accountIndex}`,
  }),

  SUBSCRIBE_ACCOUNT_POSITIONS: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `account_all_positions_fe/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_POSITIONS: (
    accountIndex: number,
  ): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `account_all_positions_fe/${accountIndex}`,
  }),

  SUBSCRIBE_ACCOUNT_ORDERS: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `account_all_orders/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_ORDERS: (accountIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `account_all_orders/${accountIndex}`,
  }),

  SUBSCRIBE_ACCOUNT_TRADES: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `account_all_trades/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_TRADES: (accountIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `account_all_trades/${accountIndex}`,
  }),

  SUBSCRIBE_USER_STATS: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `user_stats/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_USER_STATS: (accountIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `user_stats/${accountIndex}`,
  }),

  SUBSCRIBE_POOL_INFO: (poolIndex: number): SubscribeMessage => ({
    type: 'subscribe',
    channel: `pool_info/${poolIndex}`,
  }),

  SUBSCRIBE_POOL_DATA: (poolIndex: number): SubscribeMessage => ({
    type: 'subscribe',
    channel: `pool_data/${poolIndex}`,
  }),

  UNSUBSCRIBE_POOL_DATA: (poolIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `pool_data/${poolIndex}`,
  }),

  UNSUBSCRIBE_POOL_INFO: (poolIndex: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `pool_info/${poolIndex}`,
  }),

  SUBSCRIBE_PUBLIC_MARKET_DATA: (marketId: number): SubscribeMessage => ({
    type: 'subscribe',
    channel: `public_market_data/${marketId}`,
  }),

  UNSUBSCRIBE_PUBLIC_MARKET_DATA: (marketId: number): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `public_market_data/${marketId}`,
  }),

  SUBSCRIBE_PERPS_MARKETS_STATS: (): SubscribeMessage => ({
    type: 'subscribe',
    channel: 'market_stats/all',
  }),

  UNSUBSCRIBE_PERPS_MARKETS_STATS: (): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: 'market_stats/all',
  }),

  SUBSCRIBE_SPOT_MARKETS_STATS: (): SubscribeMessage => ({
    type: 'subscribe',
    channel: 'spot_market_stats/all',
  }),

  UNSUBSCRIBE_SPOT_MARKETS_STATS: (): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: 'spot_market_stats/all',
  }),

  SUBSCRIBE_BLOCK_HEIGHT: (): SubscribeMessage => ({
    type: 'subscribe',
    channel: 'height',
  }),

  SUBSCRIBE_ACCOUNT_TRANSACTIONS: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `account_tx/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_TRANSACTIONS: (
    accountIndex: number,
  ): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `account_tx/${accountIndex}`,
  }),

  SUBSCRIBE_ACCOUNT_NOTIFICATION: (
    accountIndex: number,
    auth?: string,
  ): SubscribeMessage => ({
    type: 'subscribe',
    channel: `notification/${accountIndex}`,
    ...(typeof auth === 'string' ? { auth } : {}),
  }),

  UNSUBSCRIBE_ACCOUNT_NOTIFICATION: (
    accountIndex: number,
  ): UnsubscribeMessage => ({
    type: 'unsubscribe',
    channel: `notification/${accountIndex}`,
  }),
};
