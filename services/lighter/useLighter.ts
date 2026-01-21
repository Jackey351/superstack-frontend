/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Lighter Data Store - Main data storage
 * Stores order book, trades, accounts and other market data
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  AccountInfo,
  CreateIntentAddressParams,
  LighterPerpsMarketStats,
  LighterOrderBook,
  LighterTrade,
  LighterAccountData,
  OrderBookDetail,
} from './types';
import { lighterService } from '.';

// Types
interface LighterDataState {
  // Market data
  orderBook: LighterOrderBook | null;
  perpsOrderBookMetas: Record<string, OrderBookDetail | undefined>;
  trades: LighterTrade[] | null;
  newTrades: LighterTrade[] | null;
  liquidationTrades: LighterTrade[] | null;
  perpsMarketsStats: Record<string, LighterPerpsMarketStats>;
  spotMarketsStats: Record<string, LighterPerpsMarketStats>;

  // Account data (stored by account index)
  accounts: Record<number, LighterAccountData>;
  accountList: AccountInfo[];
  solanaForwardAddress: string;
  evmForwardAddress: string;
  points: number;

  // Block height
  height: number;

  // Current account index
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
 * Lighter Main Data Store
 * Uses immer middleware to support direct state mutation
 */
export const useLighter = create<LighterDataState>()(
  immer(
    (): LighterDataState => ({
      // Market data initial values
      orderBook: null,
      perpsOrderBookMetas: {},
      trades: null,
      newTrades: null,
      liquidationTrades: null,
      perpsMarketsStats: {},
      spotMarketsStats: {},

      // Account data
      accounts: {},
      accountList: [],
      solanaForwardAddress: '',
      evmForwardAddress: '',
      points: 0,

      // Block height
      height: 0,

      // Current account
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
 * Get data for a specific account
 */
export function getAccountData(
  accountIndex: number,
): LighterAccountData | undefined {
  return useLighter.getState().accounts[accountIndex];
}

/**
 * Get list of all account basic info
 */
export function getAccountList(): AccountInfo[] {
  return useLighter.getState().accountList;
}

/**
 * Get basic info for specific or current account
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
 * Get main account basic info
 */
export function getMainAccountInfo(): AccountInfo | undefined {
  return useLighter
    .getState()
    .accountList.find((item) => item.account_type === 0);
}

/**
 * Get current account index
 */
export function getAccountIndex(): number {
  return useLighter.getState().accountIndex;
}

/**
 * Set current account index
 */
export function setAccountIndex(accountIndex: number) {
  useLighter.setState({ accountIndex });
}

/**
 * Get Points info
 */
export function getPoints(): number {
  return useLighter.getState().points;
}

/**
 * Get data for current authenticated account
 */
export function getCurrentAccountData(): LighterAccountData | undefined {
  const state = useLighter.getState();
  if (!state.isAuthenticated || !state.accountIndex) {
    return undefined;
  }
  return state.accounts[state.accountIndex];
}

/**
 * Get ForwardAddress
 */
export function getForwardAddress() {
  return {
    solanaForwardAddress: useLighter.getState().solanaForwardAddress,
    evmForwardAddress: useLighter.getState().evmForwardAddress,
  };
}

/**
 * Initialize Lighter data - get order book details
 */
export async function initializeLighterData(): Promise<void> {
  // const lighterService = new LighterService();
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
 * Initialize Lighter forward address - deposit
 */
export async function initializeLighterForwardAddress(
  params: Omit<CreateIntentAddressParams, 'chain_id'>,
): Promise<undefined> {
  // NodeJS.Timeout | undefined
  try {
    // const lighterService = new LighterService();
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
 * Initialize Lighter account - get account details
 */
export async function initializeAccountInfo(
  address: string,
): Promise<AccountInfo[] | undefined> {
  try {
    // const lighterService = new LighterService();
    let accountList = await lighterService.getAccountList(address);
    const accountIndex = accountList[0].account_index;
    const accountMetadata = await lighterService.accountMetadata({
      l1_address: address,
      account_index: accountIndex,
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
    useLighter.setState({
      accountList,
      accountIndex,
    });
    const mainAccountInfo = accountList[0];
    await lighterService.getAuthToken(mainAccountInfo.account_index);
    await initializePoints(mainAccountInfo.account_index);
    return accountList;
  } catch (error) {
    console.error('Failed to initialize account info:', error);
    useLighter.setState({ accountList: [] });
  }
}

/**
 * Initialize Lighter points - get referral score
 */
async function initializePoints(account_index: number): Promise<void> {
  try {
    // const lighterService = new LighterService();
    const points = await lighterService.points(account_index);
    useLighter.setState({ points });
  } catch (error) {
    console.error('Failed to initialize Points:', error);
    useLighter.setState({ points: 0 });
  }
}

/**
 * Find Token details by symbol (reactive Hook)
 */
export function useLighterTokenDetailBySymbol(
  symbol: string,
): OrderBookDetail | undefined {
  return useLighter((state) => state.perpsOrderBookMetas[symbol]);
}

export function useLighterAccount() {
  return getAccountInfo();
}
