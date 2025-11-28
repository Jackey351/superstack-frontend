/**
 * Lighter Data Store - 主数据存储
 * 存储订单簿、交易、账户等市场数据
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { LighterService } from './LighterService';
import { OrderBookDetail } from './types';

// Types
interface OrderBookLevel {
  price: number;
  size: number;
}

interface OrderBook {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
}

interface Trade {
  type: string;
  usd_amount: number;
  // ... other trade properties
}

interface Position {
  position?: number;
  sign: number;
  total_funding_paid_out: number;
  // ... other position properties
}

interface Order {
  order_id: string;
  status: string;
  // ... other order properties
}

interface PoolShare {
  public_pool_index: number;
  shares_amount: number;
  entry_usdc: number;
}

interface AccountData {
  trades?: Record<string, Trade[]>;
  weeklyVolume?: number;
  monthlyVolume?: number;
  totalVolume?: number;
  dailyVolume?: number;
  positions?: Record<string, Position>;
  shares?: PoolShare[];
  activeOrders?: Record<string, Order[]>;
  inactiveOrders?: Record<string, Order[]>;
  assetBalances?: Record<string, unknown>;
  poolInfo?: unknown;
  portfolioStats?: unknown;
}

interface LighterDataState {
  // 市场数据
  orderBook: OrderBook | null;
  orderBookDetails: OrderBookDetail[] | null;
  trades: Trade[] | null;
  newTrades: Trade[] | null;
  liquidationTrades: Trade[] | null;
  perpsMarketsStats: Record<string, unknown>;
  spotMarketsStats: Record<string, unknown>;

  // 账户数据（按账户索引存储）
  accounts: Record<number, AccountData>;

  // 区块高度
  height: number;

  // 当前账户索引
  accountIndex: number;
  isAuthenticated: boolean;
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
      orderBookDetails: null,
      trades: null,
      newTrades: null,
      liquidationTrades: null,
      perpsMarketsStats: {},
      spotMarketsStats: {},

      // 账户数据
      accounts: {},

      // 区块高度
      height: 0,

      // 当前账户
      accountIndex: 0,
      isAuthenticated: false,
    }),
  ),
);

/**
 * 获取特定账户的数据
 */
export function getAccountData(accountIndex: number): AccountData | undefined {
  return useLighter.getState().accounts[accountIndex];
}

/**
 * 获取当前认证账户的数据
 */
export function getCurrentAccountData(): AccountData | undefined {
  const state = useLighter.getState();
  if (!state.isAuthenticated || !state.accountIndex) {
    return undefined;
  }
  return state.accounts[state.accountIndex];
}

/**
 * 初始化 Lighter 数据 - 获取订单簿详情
 */
export async function initializeLighterData(): Promise<void> {
  const lighterService = new LighterService();
  try {
    const orderBookDetails = await lighterService.getOrderBookDetails();
    useLighter.setState({ orderBookDetails });
  } catch (error) {
    console.error('Failed to initialize Lighter data:', error);
  }
}

/**
 * 根据 symbol 查找Token详情（响应式 Hook）
 */
export function useLighterTokenDetailBySymbol(
  symbol: string,
): OrderBookDetail | undefined {
  return useLighter((state) =>
    state.orderBookDetails?.find((detail) => detail.symbol === symbol),
  );
}
