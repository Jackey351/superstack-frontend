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
  accountList: AccountInfo[];
  solanaForwardAddress: string;
  evmForwardAddress: string;
  points: number;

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
      accountList: [],
      solanaForwardAddress: '',
      evmForwardAddress: '',
      points: 0,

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
 * 获取所有账户基础信息列表
 */
export function getAccountList(): AccountInfo[] {
  return useLighter.getState().accountList;
}

/**
 * 获取特定或当前账户基础信息
 */
export function getAccountInfo(accountIndex?: number): AccountInfo | undefined {
  if (!accountIndex) {
    accountIndex = useLighter.getState().accountIndex;
  }
  return useLighter
    .getState()
    .accountList.find((item) => item.account_index === accountIndex);
}

/**
 * 获取主账户基础信息
 */
export function getMainAccountInfo(): AccountInfo | undefined {
  return useLighter
    .getState()
    .accountList.find((item) => item.account_type === 0);
}

/**
 * 获取当前账户索引
 */
export function getAccountIndex(): number {
  return useLighter.getState().accountIndex;
}

/**
 * 设置当前账户索引
 */
export function setAccountIndex(accountIndex: number) {
  useLighter.setState({ accountIndex });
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
): Promise<AccountInfo[] | undefined> {
  try {
    const lighterService = new LighterService();
    let accountList = await lighterService.getAccountList(address);
    const accountIndex = accountList[0].account_index;
    const authRes = await lighterService.getAuthToken(accountIndex);
    const accountMetadata = await lighterService.accountMetadata({
      l1_address: address,
      // '1764335030:569560:0:c617c617d55ec7d51b4e7fbfaa68775650009b7fa521cb3674b56ff8463d80241a402a6078ed4668e9d4a9e9a9546f0d3bbd5a92a367f75b01c45be83ce1cdee4f211d827780411f7922351577cf2c2d' ??
      auth: authRes?.auth ?? '',
    });
    accountList = accountList.map((account) => ({
      ...account,
      name:
        account.account_type === 0
          ? 'Lighter Main Account'
          : (accountMetadata?.find(
              (metadata) => metadata.account_index === account.account_index,
            )?.name ?? account.name),
    }));
    console.log({ accountList });
    useLighter.setState({
      accountList,
      accountIndex,
    });
    const mainAccountInfo = accountList[0];
    const authInfo = await lighterService.getAuthToken(
      mainAccountInfo.account_index,
    );
    await initializePoints(mainAccountInfo.account_index, authInfo?.auth ?? '');
    return accountList;
  } catch (error) {
    console.error('Failed to initialize account info:', error);
    useLighter.setState({ accountList: [] });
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
  return getAccountInfo();
}
