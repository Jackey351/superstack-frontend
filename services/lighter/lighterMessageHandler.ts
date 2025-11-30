/**
 * Lighter Message Handler - 消息处理器
 * 处理所有 WebSocket 消息并更新数据 store
 *
 * 此文件使用原始压缩代码风格，禁用部分 lint 规则
 */

/* eslint-disable @typescript-eslint/no-unused-expressions */

import {
  LighterAccountData,
  LighterOrder,
  LighterPerpsMarketStats,
  LighterPosition,
  LighterTrade,
} from './types';
import { useLighter } from './useLighter';

// Types
interface OrderBookLevel {
  price: number;
  size: number;
}

interface OrderBook {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
}

interface PoolShare {
  public_pool_index: number;
  shares_amount: number;
  entry_usdc: number;
}

interface AccountState {
  trades?: Record<string, LighterTrade[]>;
  weeklyVolume?: number;
  monthlyVolume?: number;
  totalVolume?: number;
  dailyVolume?: number;
  positions?: Record<string, LighterPosition>;
  shares?: PoolShare[];
  activeOrders?: Record<string, LighterOrder[]>;
  inactiveOrders?: Record<string, LighterOrder[]>;
  assetBalances?: Record<string, unknown>;
  poolInfo?: unknown;
  portfolioStats?: unknown;
}

interface WebSocketMessage {
  type: string;
  channel?: string;
  session_id?: string;
  [key: string]: unknown;
}

enum OrderStatus {
  Open = 'open',
  Pending = 'pending',
  InProgress = 'in_progress',
}

enum TradeType {
  Trade = 'trade',
  Liquidation = 'liquidation',
}

// Global state variables - 对应原始代码的全局变量
let m3: number | null = null; // currentMarketId
let ap: OrderBook = { asks: [], bids: [] }; // pendingOrderBook
let Og: LighterTrade[] = []; // pendingTrades
let Ng: LighterTrade[] = []; // pendingLiquidationTrades
let ey: Record<string, LighterPerpsMarketStats> = {}; // pendingPerpsMarketsStats
let ty: Record<string, LighterPerpsMarketStats> = {}; // pendingSpotMarketsStats
let mS: Record<number, unknown> = {}; // pendingPoolInfo
let _7 = 0; // currentHeight
let Jz: NodeJS.Timeout | null = null; // updateIntervalId

// Transaction handlers
const gE: Array<(tx: unknown) => void> = [];

/**
 * 注册交易处理器
 */
export function registerTransactionHandler(
  handler: (tx: unknown) => void,
): void {
  gE.push(handler);
}

/**
 * Zz - 合并订单簿价格层级（双指针算法）
 */
const Zz = (
  e: OrderBookLevel[],
  t: OrderBookLevel[],
  n: boolean,
  r = true,
): OrderBookLevel[] => {
  const i = new Array(e.length + t.length);
  let s = 0;
  let a = 0;
  let o = 0;
  for (; s < t.length || a < e.length; )
    if (s >= t.length) {
      if ((a++, r && e[a - 1].size == 0)) continue;
      i[o++] = e[a - 1];
    } else if (a >= e.length) {
      if ((s++, r && t[s - 1].size == 0)) continue;
      i[o++] = t[s - 1];
    } else {
      const c = t[s],
        u = e[a];
      if (c.price === u.price) {
        if ((s++, a++, r && u.size == 0)) continue;
        i[o++] = u;
      } else if (n ? c.price < u.price : c.price > u.price) {
        if ((s++, r && c.size == 0)) continue;
        i[o++] = c;
      } else {
        if ((a++, r && u.size == 0)) continue;
        i[o++] = u;
      }
    }
  return ((i.length = o), i);
};

/**
 * y7 - 合并订单簿
 */
const y7 = (
  e: OrderBook,
  t: OrderBook = { asks: [], bids: [] },
  n = false,
): OrderBook => ({
  asks: Zz(e.asks, t.asks, true, !n),
  bids: Zz(e.bids, t.bids, false, !n),
});

/**
 * Cc - 检查 perps 市场 ID 是否在白名单中
 * 暂时返回 true，不过滤任何市场
 */
const Cc = (_e: string, _t: number): boolean => true;

/**
 * _2e - 检查 spot 市场 ID 是否在白名单中
 * 暂时返回 true，不过滤任何资产
 */
const _2e = (_e: string, _t: number): boolean => true;

/**
 * B8 - 对象过滤函数
 * 过滤对象，只保留满足条件的键值对
 */
const B8 = <T extends Record<string, unknown>>(
  e: T | null | undefined,
  t: (value: unknown, key: string) => boolean,
): T => {
  if (e == null) return {} as T;
  const result: Record<string, unknown> = {};
  Object.entries(e).forEach(([key, value]) => {
    if (t(value, key)) {
      result[key] = value;
    }
  });
  return result as T;
};

/**
 * Qh - 过滤 perps 数据（只保留支持的市场）
 */
const Qh = <T extends Record<string, unknown>>(e: T, t: string): T =>
  B8(e, (_n, r) => Cc(t, Number(r)));

/**
 * HJ - 过滤 spot 数据（只保留支持的资产）
 */
const HJ = <T extends Record<string, unknown>>(e: T, t: string): T =>
  B8(e, (_n, r) => _2e(t, Number(r)));

/**
 * v7 - 合并交易
 */
const v7 = (e: LighterTrade[], t: LighterTrade[] = []): LighterTrade[] =>
  [
    ...e.filter(
      (n) => n.type === TradeType.Trade || n.type === TradeType.Liquidation,
    ),
    ...t,
  ].slice(0, 200);

/**
 * b7 - 合并清算交易
 */
const b7 = (e: LighterTrade[], t: LighterTrade[] = []): LighterTrade[] =>
  [...e, ...t].slice(0, 200);

/**
 * qJ - 合并 perps 统计数据
 */
const qJ = (
  e: Record<string, LighterPerpsMarketStats>,
  t: Record<string, LighterPerpsMarketStats>,
): Record<string, LighterPerpsMarketStats> => ({
  ...t,
  ...e,
});

/**
 * WJ - 合并 spot 统计数据
 */
const WJ = (
  e: Record<string, LighterPerpsMarketStats>,
  t: Record<string, LighterPerpsMarketStats>,
): Record<string, LighterPerpsMarketStats> => ({
  ...t,
  ...e,
});

/**
 * tY - 数组分区
 */
const tY = <T>(e: T[], t: (item: T) => boolean): [T[], T[]] => {
  const n: T[] = [];
  const r: T[] = [];
  e.forEach((i) => {
    if (t(i)) {
      n.push(i);
    } else {
      r.push(i);
    }
  });
  return [n, r];
};

/**
 * jF - 数组去重
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const jF = <T extends Record<string, any>>(e: T[], t: string): T[] => {
  const n = new Set();
  const r: T[] = [];
  e.forEach((i) => {
    const s = i[t];
    if (!n.has(s)) {
      n.add(s);
      r.push(i);
    }
  });
  return r;
};

/**
 * GJ - 更新账户订单
 */
const GJ = (e: AccountState, t: Record<string, LighterOrder[]>): void => {
  e.activeOrders ??= {};
  e.inactiveOrders ??= {};
  Object.keys(t).forEach((n) => {
    const r = e.activeOrders![n] ?? [];
    const i = e.inactiveOrders![n] ?? [];
    const s = t[n] ?? [];
    const [a, o] = tY(
      s,
      (u) =>
        u.status === OrderStatus.Open ||
        u.status === OrderStatus.Pending ||
        u.status === OrderStatus.InProgress,
    );
    const c = new Set(o.map((u) => u.order_id));
    e.activeOrders![n] = jF<LighterOrder>(
      [
        ...a.filter((u) => !c.has(u.order_id)),
        ...r.filter((u) => !c.has(u.order_id)),
      ],
      'order_id',
    );
    e.inactiveOrders![n] = jF<LighterOrder>([...o, ...i], 'order_id').slice(
      0,
      50,
    );
  });
};

/**
 * jke - 更新账户交易
 */
const jke = (e: AccountState, t: Record<string, LighterTrade[]>): void => {
  e.trades ??= {};
  e.weeklyVolume ??= 0;
  e.monthlyVolume ??= 0;
  e.totalVolume ??= 0;
  e.dailyVolume ??= 0;
  Object.keys(t).forEach((n) => {
    const r = e.trades![n] ?? [];
    const i = t[n] ?? [];
    const s = i.reduce((a, o) => a + Number(o.usd_amount), 0);
    e.trades![n] = [...i, ...r].slice(0, 50);
    e.weeklyVolume! += Number(s);
    e.monthlyVolume! += Number(s);
    e.totalVolume! += Number(s);
    e.dailyVolume! += Number(s);
  });
};

/**
 * Dke - 设置账户交易量
 */
const Dke = (
  e: AccountState,
  t: number,
  n: number,
  r: number,
  i: number,
): void => {
  e.weeklyVolume = t;
  e.monthlyVolume = n;
  e.totalVolume = r;
  e.dailyVolume = i;
};

/**
 * Fke - 更新账户持仓
 */
const Fke = (
  e: AccountState,
  t: Record<string, LighterPosition>,
  n?: Record<string, number>,
): void => {
  e.positions ??= {};
  Object.keys(t).forEach((r) => {
    const i = e.positions![r];
    const s = t[r];
    if (!s.position || (i && s.sign !== i.sign)) {
      e.positions![r] = {
        ...s,
        total_funding_paid_out: 0,
      };
    } else {
      e.positions![r] = {
        ...i,
        ...s,
        total_funding_paid_out: i?.total_funding_paid_out ?? 0,
      };
    }
  });
  Object.entries(n ?? {}).forEach(([r, i]) => {
    if (e.positions![r]) {
      e.positions![r].total_funding_paid_out =
        (e.positions![r].total_funding_paid_out ?? 0) + i;
    }
  });
};

/**
 * Bke - 更新池份额
 */
const Bke = (e: AccountState, t: PoolShare[]): void => {
  e.shares ??= [];
  t.forEach((n) => {
    const r = e.shares!.find(
      ({ public_pool_index: i }) => i === n.public_pool_index,
    );
    if (!r) return e.shares!.push(n);
    r.shares_amount = n.shares_amount;
    r.entry_usdc = n.entry_usdc;
  });
};

/**
 * g3 - 启动批量更新机制
 */
const g3 = (): void => {
  Jz === null &&
    (Jz = setInterval(() => {
      ((ap.asks.length > 0 ||
        ap.bids.length > 0 ||
        Og.length > 0 ||
        Ng.length > 0 ||
        Object.keys(ey).length > 0 ||
        Object.keys(ty).length > 0 ||
        Object.keys(mS).length > 0) &&
        useLighter.setState((t) => {
          ((ap.asks.length > 0 || ap.bids.length > 0) &&
            (t.orderBook = y7(ap, t.orderBook ?? void 0)),
            Og.length > 0 && (t.trades = v7(Og, t.trades ?? void 0)),
            Ng.length > 0 &&
              (t.liquidationTrades = b7(Ng, t.liquidationTrades ?? void 0)),
            Object.keys(ey).length > 0 &&
              (t.perpsMarketsStats = qJ(ey, t.perpsMarketsStats)),
            Object.keys(ty).length > 0 &&
              (t.spotMarketsStats = WJ(ty, t.spotMarketsStats)),
            Object.entries(mS).forEach(([n, r]) => {
              ((t.accounts[Number(n)] ??= {}),
                (t.accounts[Number(n)].poolInfo = r));
            }),
            (t.height = _7));
        }),
        (ap = { asks: [], bids: [] }),
        (Og = []),
        (Ng = []),
        (ey = {}),
        (ty = {}),
        (mS = {}));
    }, 500));
};

/**
 * zke - 订单簿订阅处理
 */
const zke = (e: Record<string, unknown>): void => {
  m6(e.channel as string, m3) ||
    (useLighter.setState({
      orderBook: y7(e.order_book as OrderBook),
    }),
    (ap = { asks: [], bids: [] }),
    g3());
};

/**
 * Uke - 订单簿更新处理
 */
const Uke = (e: Record<string, unknown>): void => {
  m6(e.channel as string, m3) || (ap = y7(e.order_book as OrderBook, ap, true));
};

/**
 * Hke - 交易订阅处理
 */
const Hke = (e: Record<string, unknown>): void => {
  m6(e.channel as string, m3) ||
    (useLighter.setState({
      trades: v7((e.trades as LighterTrade[]) ?? []),
      newTrades: e.trades as LighterTrade[],
      liquidationTrades: b7((e.liquidation_trades as LighterTrade[]) ?? []),
    }),
    (Og = []),
    (Ng = []),
    g3());
};

/**
 * Vke - 交易更新处理
 */
const Vke = (e: Record<string, unknown>): void => {
  m6(e.channel as string, m3) ||
    (useLighter.setState({
      newTrades: e.trades as LighterTrade[],
    }),
    (Og = v7(e.trades as LighterTrade[], Og ?? void 0)),
    (Ng = b7((e.liquidation_trades as LighterTrade[]) ?? [], Ng ?? void 0)));
};

/**
 * qke - 市场统计订阅处理
 */
const qke = (e: Record<string, unknown>, t?: string): void => {
  useLighter.setState((n) => {
    n.perpsMarketsStats = t
      ? Qh(e.market_stats as Record<string, LighterPerpsMarketStats>, t)
      : (e.market_stats as Record<string, LighterPerpsMarketStats>);
  });
  ey = {};
  g3();
};

/**
 * Wke - 市场统计更新处理
 */
const Wke = (e: Record<string, unknown>, t?: string): void => {
  ey = qJ(
    t
      ? Qh(e.market_stats as Record<string, LighterPerpsMarketStats>, t)
      : (e.market_stats as Record<string, LighterPerpsMarketStats>),
    ey,
  );
};

/**
 * Gke - Spot 市场统计订阅处理
 */
const Gke = (e: Record<string, unknown>, t?: string): void => {
  useLighter.setState((n) => {
    n.spotMarketsStats = t
      ? Qh(e.spot_market_stats as Record<string, LighterPerpsMarketStats>, t)
      : (e.spot_market_stats as Record<string, LighterPerpsMarketStats>);
  });
  ty = {};
  g3();
};

/**
 * $ke - Spot 市场统计更新处理
 */
const $ke = (e: Record<string, unknown>, t?: string): void => {
  ty = WJ(
    t
      ? Qh(e.spot_market_stats as Record<string, LighterPerpsMarketStats>, t)
      : (e.spot_market_stats as Record<string, LighterPerpsMarketStats>),
    ty,
  );
};

/**
 * Kke - 账户交易订阅处理
 */
const Kke = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  useLighter.setState((n) => {
    n.accounts[t] ??= {};
    n.accounts[t].trades = {};
    n.accounts[t].weeklyVolume = 0;
    n.accounts[t].monthlyVolume = 0;
    n.accounts[t].totalVolume = 0;
    n.accounts[t].dailyVolume = 0;
    Dke(
      n.accounts[t],
      e.weekly_volume as number,
      e.monthly_volume as number,
      e.total_volume as number,
      e.daily_volume as number,
    );
  });
};

/**
 * Yke - 账户交易更新处理
 */
const Yke = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    jke(
      r.accounts[n],
      t
        ? Qh(e.trades as Record<string, LighterTrade[]>, t)
        : (e.trades as Record<string, LighterTrade[]>),
    );
  });
};

/**
 * Xke - 账户持仓订阅处理
 */
const Xke = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    r.accounts[n].positions = t
      ? Qh(e.positions as Record<string, LighterPosition>, t)
      : (e.positions as Record<string, LighterPosition>);
    r.accounts[n].shares = e.shares as PoolShare[];
  });
};

/**
 * Qke - 账户持仓更新处理
 */
const Qke = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    Fke(
      r.accounts[n],
      t
        ? Qh(e.positions as Record<string, LighterPosition>, t)
        : (e.positions as Record<string, LighterPosition>),
      e.last_funding_round as Record<string, number>,
    );
    Bke(r.accounts[n], e.shares as PoolShare[]);
  });
};

/**
 * Zke - 账户订单订阅处理
 */
const Zke = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    r.accounts[n].activeOrders = {};
    r.accounts[n].inactiveOrders = {};
    GJ(
      r.accounts[n],
      t
        ? Qh(e.orders as Record<string, LighterOrder[]>, t)
        : (e.orders as Record<string, LighterOrder[]>),
    );
  });
};

/**
 * Jke - 账户订单更新处理
 */
const Jke = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    GJ(
      r.accounts[n],
      t
        ? Qh(e.orders as Record<string, LighterOrder[]>, t)
        : (e.orders as Record<string, LighterOrder[]>),
    );
  });
};

/**
 * eAe - 用户统计订阅处理
 */
const eAe = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  useLighter.setState((n) => {
    n.accounts[t] ??= {};
    n.accounts[t].portfolioStats =
      e.stats as LighterAccountData['portfolioStats'];
  });
};

/**
 * tAe - 用户统计更新处理
 */
const tAe = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  useLighter.setState((n) => {
    n.accounts[t] ??= {};
    n.accounts[t].portfolioStats =
      e.stats as LighterAccountData['portfolioStats'];
  });
};

/**
 * nAe - 账户资产订阅处理
 */
const nAe = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    r.accounts[n].assetBalances = t
      ? HJ(e.assets as Record<string, unknown>, t)
      : (e.assets as Record<string, unknown>);
  });
};

/**
 * rAe - 账户资产更新处理
 */
const rAe = (e: Record<string, unknown>, t?: string): void => {
  const n = id(e.channel as string);
  useLighter.setState((r) => {
    r.accounts[n] ??= {};
    r.accounts[n].assetBalances ??= {};
    r.accounts[n].assetBalances = {
      ...r.accounts[n].assetBalances,
      ...(t
        ? HJ(e.assets as Record<string, unknown>, t)
        : (e.assets as Record<string, unknown>)),
    };
  });
};

/**
 * iAe - 账户交易处理
 */
const iAe = (e: Record<string, unknown>): void => {
  (e.txs as unknown[]).forEach((t) => gE.forEach((n) => n(t)));
};

/**
 * sAe - 池信息订阅处理
 */
const sAe = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  mS = {};
  useLighter.setState((n) => {
    n.accounts[t] ??= {};
    n.accounts[t].poolInfo = e.pool_info;
  });
  g3();
};

/**
 * aAe - 池信息更新处理
 */
const aAe = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  mS[t] = e.pool_info;
};

/**
 * oAe - 高度订阅处理
 */
const oAe = (e: Record<string, unknown>): void => {
  _7 = e.height as number;
  useLighter.setState({
    height: e.height as number,
  });
};

/**
 * lAe - 高度更新处理
 */
const lAe = (e: Record<string, unknown>): void => {
  _7 = e.height as number;
};

/**
 * cAe - 通知订阅处理
 */
const cAe = (
  e: Record<string, unknown>,
  t?: (notif: unknown) => void,
): void => {
  t && (e.notifs as unknown[]).forEach((n) => t(n));
};

/**
 * uAe - 通知更新处理
 */
const uAe = (
  e: Record<string, unknown>,
  t?: (notif: unknown) => void,
): void => {
  t && (e.notifs as unknown[]).forEach((n) => t(n));
};

/**
 * dAe - 重置市场数据
 */
const dAe = (e: number): void => {
  m3 = e;
  Og = [];
  Ng = [];
  ap = { asks: [], bids: [] };
  useLighter.setState({
    orderBook: null,
    trades: null,
    liquidationTrades: null,
  });
};

const m6 = (e: string, t: number | null): boolean =>
  e.split(':')[1] !== 'all' && t !== Number(e.split(':')[1]);

/**
 * id - 提取账户索引
 */
const id = (e: string): number => {
  const t = Number(e.split(':')[1]);
  return Number.isNaN(t) ? 0 : t;
};

/**
 * Rke - 主消息路由器
 */
const Rke = (
  e: WebSocketMessage,
  t?: (notif: unknown) => void,
  n?: string,
): void => {
  switch (e.type) {
    case 'subscribed/order_book':
      return zke(e);
    case 'update/order_book':
      return Uke(e);
    case 'subscribed/trade':
      return Hke(e);
    case 'update/trade':
      return Vke(e);
    case 'subscribed/market_stats':
      return qke(e, n);
    case 'update/market_stats':
      return Wke(e, n);
    case 'subscribed/spot_market_stats':
      return Gke(e, n);
    case 'update/spot_market_stats':
      return $ke(e, n);
    case 'subscribed/account_all_trades':
      return Kke(e);
    case 'update/account_all_trades':
      return Yke(e, n);
    case 'subscribed/account_all_positions_fe':
      return Xke(e, n);
    case 'update/account_all_positions_fe':
      return Qke(e, n);
    case 'subscribed/account_all_orders':
      return Zke(e, n);
    case 'update/account_all_orders':
      return Jke(e, n);
    case 'subscribed/user_stats':
      return eAe(e);
    case 'update/user_stats':
      return tAe(e);
    case 'subscribed/account_all_assets':
      return nAe(e, n);
    case 'update/account_all_assets':
      return rAe(e, n);
    case 'update/account_tx':
      return iAe(e);
    case 'subscribed/pool_info':
      return sAe(e);
    case 'update/pool_info':
      return aAe(e);
    case 'subscribed/height':
      return oAe(e);
    case 'update/height':
      return lAe(e);
    case 'subscribed/notification':
      return cAe(e, t);
    case 'update/notification':
      return uAe(e, t);
    case 'connected':
      console.log(`Websocket session id: ${e.session_id}`);
      return;
    default:
      return;
  }
};

/**
 * 主消息路由器 - 对外接口
 */
export function handleWebSocketMessage(
  message: WebSocketMessage,
  notificationHandler?: (notif: unknown) => void,
  environment?: string,
): void {
  Rke(message, notificationHandler, environment);
}

/**
 * 重置市场数据 - 对外接口
 */
export function resetMarketData(marketId: number): void {
  dAe(marketId);
}
