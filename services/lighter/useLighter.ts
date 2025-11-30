/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Lighter Data Store - 主数据存储
 * 存储订单簿、交易、账户等市场数据
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { LighterService } from './LighterService';
import {
  AccountInfo,
  CreateIntentAddressParams,
  LighterPerpsMarketStats,
  LighterOrderBook,
  LighterTrade,
  LighterAccountData,
  OrderBookDetail,
} from './types';
import {
  requestLighterAuth,
  RequestLighterAuthResponse as AuthInfo,
} from '@/api/lighter';

let isInitializingAuth = false;

// Types
interface LighterDataState {
  // 市场数据
  orderBook: LighterOrderBook | null;
  perpsOrderBookMetas: Record<string, OrderBookDetail | undefined>;
  trades: LighterTrade[] | null;
  newTrades: LighterTrade[] | null;
  liquidationTrades: LighterTrade[] | null;
  perpsMarketsStats: Record<string, LighterPerpsMarketStats>;
  spotMarketsStats: Record<string, LighterPerpsMarketStats>;

  // 账户数据（按账户索引存储）
  accounts: Record<number, LighterAccountData>;
  accountInfo: AccountInfo;
  solanaForwardAddress: string;
  evmForwardAddress: string;
  points: number;
  authInfo: AuthInfo;

  // 区块高度
  height: number;

  // 当前账户索引
  accountIndex: number;
  isAuthenticated: boolean;

  currentMarketId: number;
  assetMetas: any;
  spotOrderBookMetas: any;

  preferences: {
    orderBookGroupBy: Record<string, number>;
    accounts: any;
  };
}

/**
 * Lighter 主数据 Store
 * 使用 immer 中间件支持直接修改状态
 */
export const useLighter = create<LighterDataState>()(
  immer(
    (): LighterDataState => ({
      // 市场数据初始值
      orderBook: null,
      perpsOrderBookMetas: {},
      trades: null,
      newTrades: null,
      liquidationTrades: null,
      perpsMarketsStats: {},
      spotMarketsStats: {},

      // 账户数据
      accounts: {},
      accountInfo: {} as AccountInfo,
      solanaForwardAddress: '',
      evmForwardAddress: '',
      points: 0,
      authInfo: {
        auth: "1764497923:269:0:ed7055b06ecdf20378106ac1f3e79ad6f611649748d9ca892bfa0979aba9801bb85e86c27378771af112d790b6327ddcaf5faff362b3c867c3aee52214adf45618ed1149990447a09dacc781127c553d"

      } as AuthInfo,

      // 区块高度
      height: 0,

      // 当前账户
      accountIndex: -1,
      isAuthenticated: false,
      currentMarketId: -1,

      assetMetas: {},
      spotOrderBookMetas: {},

      preferences: {
        orderBookGroupBy: {},
        accounts: {},
      },
    }),
  ),
);

/**
 * 获取特定账户的数据
 */
export function getAccountData(
  accountIndex: number,
): LighterAccountData | undefined {
  return useLighter.getState().accounts[accountIndex];
}

/**
 * 获取特定账户详情
 */
export function getAccountInfo(): AccountInfo {
  return useLighter.getState().accountInfo;
}

/**
 * 获取Auth信息
 */
export function getAuthInfo(): AuthInfo {
  const authInfo = useLighter.getState().authInfo;
  if (!isInitializingAuth && Date.now() > authInfo.expiresAt) {
    const accountInfo = useLighter.getState().accountInfo;
    isInitializingAuth = true;
    initializeAuth(accountInfo.account_index).finally(() => {
      isInitializingAuth = false;
    });
  }
  return authInfo;
}

/**
 * 获取Points信息
 */
export function getPoints(): number {
  return useLighter.getState().points;
}

/**
 * 获取当前认证账户的数据
 */
export function getCurrentAccountData(): LighterAccountData | undefined {
  const state = useLighter.getState();
  if (!state.isAuthenticated || !state.accountIndex) {
    return undefined;
  }
  return state.accounts[state.accountIndex];
}

/**
 * 获取ForwardAddress
 */
export function getForwardAddress() {
  return {
    solanaForwardAddress: useLighter.getState().solanaForwardAddress,
    evmForwardAddress: useLighter.getState().evmForwardAddress,
  };
}

/**
 * 初始化 Lighter 数据 - 获取订单簿详情
 */
export async function initializeLighterData(): Promise<void> {
  const lighterService = new LighterService();
  try {
    const perpsOrderBookMetas = await lighterService.getOrderBookDetails();
    useLighter.setState({
      perpsOrderBookMetas: perpsOrderBookMetas.reduce(
        (r, c) => {
          r[c.market_id] = c;
          return r;
        },
        {} as Record<string, OrderBookDetail | undefined>,
      ),
    });
  } catch (error) {
    console.error('Failed to initialize Lighter data:', error);
  }
  try {
    const perpsOrderBookMetas = await lighterService.getOrderBookDetails();
    useLighter.setState({
      perpsOrderBookMetas: perpsOrderBookMetas.reduce(
        (r, c) => {
          r[c.market_id] = c;
          return r;
        },
        {} as Record<string, OrderBookDetail | undefined>,
      ),
    });
  } catch (error) {
    console.error('Failed to initialize Lighter data:', error);
  }
}

/**
 * 初始化 Lighter forward 地址 - deposit
 */
export async function initializeLighterForwardAddress(
  params: Omit<CreateIntentAddressParams, 'chain_id'>,
): Promise<undefined> {
  // NodeJS.Timeout | undefined
  try {
    const lighterService = new LighterService();
    const chainIdList = ['101', '42161', '43114', '8453', '999'];
    async function createIntentAddress() {
      let solanaForwardAddress = '';
      let evmForwardAddress = '';
      for (const chainId of chainIdList) {
        const forwardAddress = await lighterService.createIntentAddress({
          ...params,
          chain_id: chainId,
        });
        if (chainId === '101') {
          solanaForwardAddress = forwardAddress;
        } else {
          evmForwardAddress = forwardAddress;
        }
      }
      useLighter.setState({ solanaForwardAddress, evmForwardAddress });
    }
    createIntentAddress();
    // const interval = setInterval(async () => {
    //   const res = await lighterService.getBridgeStatus(params.from_addr);
    //   const flag = chainIdList.every((chainId) =>
    //     res.find(
    //       (item) =>
    //         item.status === 'pending' && item.source_chain_id === chainId,
    //     ),
    //   );
    //   if (!flag) {
    //     createIntentAddress();
    //   }
    // }, 5000);
    // return interval;
  } catch (error) {
    console.error('Failed to initialize Lighter forward address:', error);
  }
}

/**
 * 初始化 Lighter 账户 - 获取账户详情
 */
export async function initializeAccountInfo(
  address: string,
): Promise<AccountInfo | undefined> {
  try {
    const lighterService = new LighterService();
    const accountInfo = await lighterService.getAccountInfo(address);
    useLighter.setState({ accountInfo });
    useLighter.setState({ accountIndex: accountInfo.account_index });
    const authInfo = await initializeAuth(accountInfo.account_index);
    await initializePoints(accountInfo.account_index, authInfo?.auth ?? '');
    return accountInfo;
  } catch (error) {
    console.error('Failed to initialize account info:', error);
    useLighter.setState({ accountInfo: {} as AccountInfo });
  }
}

/**
 * 初始化 Lighter auth
 */
async function initializeAuth(
  account_index: number,
): Promise<AuthInfo | undefined> {
  try {
    const authInfo = await requestLighterAuth({
      accountIndex: account_index,
      expiresInMs: Date.now() + 10 * 60 * 1000,
    });
    useLighter.setState({ authInfo });
    return authInfo;
  } catch (error) {
    console.error('Failed to initialize auth:', error);
    useLighter.setState({ authInfo: {} as AuthInfo });
  }
}

/**
 * 初始化 Lighter points - 获取referral分数
 */
async function initializePoints(
  account_index: number,
  auth: string,
): Promise<void> {
  try {
    const lighterService = new LighterService();
    const points = await lighterService.points({
      account_index,
      auth,
    });
    useLighter.setState({ points });
  } catch (error) {
    console.error('Failed to initialize Points:', error);
    useLighter.setState({ points: 0 });
  }
}

/**
 * 根据 symbol 查找Token详情（响应式 Hook）
 */
export function useLighterTokenDetailBySymbol(
  symbol: string,
): OrderBookDetail | undefined {
  return useLighter((state) => state.perpsOrderBookMetas[symbol]);
}

export function useLighterAccount() {
  return useLighter((state) => state.accountInfo);
}
