/**
 * Lighter Message Handler - Message Processor
 * Handles all WebSocket messages and updates data store
 *
 * This file uses original compressed code style, some lint rules disabled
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

// Global state variables - Corresponding to original code's global variables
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
 * Register transaction handler
 */
export function registerTransactionHandler(
  handler: (tx: unknown) => void,
): void {
  gE.push(handler);
}

/**
 * Zz - Merge order book price levels (two-pointer algorithm)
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
 * y7 - Merge order book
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
 * Cc - Check if perps market ID is in whitelist
 * Currently returns true, no filtering
 */
const Cc = (_e: string, _t: number): boolean => true;

/**
 * _2e - Check if spot market ID is in whitelist
 * Currently returns true, no filtering
 */
const _2e = (_e: string, _t: number): boolean => true;

/**
 * B8 - Object filter function
 * Filters object, keeping only key-value pairs that satisfy condition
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
 * Qh - Filter perps data (keep only supported markets)
 */
const Qh = <T extends Record<string, unknown>>(e: T, t: string): T =>
  B8(e, (_n, r) => Cc(t, Number(r)));

/**
 * HJ - Filter spot data (keep only supported assets)
 */
const HJ = <T extends Record<string, unknown>>(e: T, t: string): T =>
  B8(e, (_n, r) => _2e(t, Number(r)));

/**
 * v7 - Merge trades
 */
const v7 = (e: LighterTrade[], t: LighterTrade[] = []): LighterTrade[] =>
  [
    ...e.filter(
      (n) => n.type === TradeType.Trade || n.type === TradeType.Liquidation,
    ),
    ...t,
  ].slice(0, 200);

/**
 * b7 - Merge liquidation trades
 */
const b7 = (e: LighterTrade[], t: LighterTrade[] = []): LighterTrade[] =>
  [...e, ...t].slice(0, 200);

/**
 * qJ - Merge perps statistics data
 */
const qJ = (
  e: Record<string, LighterPerpsMarketStats>,
  t: Record<string, LighterPerpsMarketStats>,
): Record<string, LighterPerpsMarketStats> => ({
  ...t,
  ...e,
});

/**
 * WJ - Merge spot statistics data
 */
const WJ = (
  e: Record<string, LighterPerpsMarketStats>,
  t: Record<string, LighterPerpsMarketStats>,
): Record<string, LighterPerpsMarketStats> => ({
  ...t,
  ...e,
});

/**
 * tY - Array partition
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
 * jF - Array deduplication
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
 * GJ - Update account orders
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
 * jke - Update account trades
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
 * Dke - Set account trading volume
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
 * Fke - Update account positions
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
 * Bke - Update pool shares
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
 * g3 - Start batch update mechanism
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
 * zke - Order book subscription handler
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
 * Uke - Order book update handler
 */
const Uke = (e: Record<string, unknown>): void => {
  m6(e.channel as string, m3) || (ap = y7(e.order_book as OrderBook, ap, true));
};

/**
 * Hke - Trade subscription handler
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
 * Vke - Trade update handler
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
 * qke - Market statistics subscription handler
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
 * Wke - Market statistics update handler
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
 * Gke - Spot market statistics subscription handler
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
 * $ke - Spot market statistics update handler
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
 * Kke - Account trades subscription handler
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
 * Yke - Account trades update handler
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
 * Xke - Account positions subscription handler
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
 * Qke - Account positions update handler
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
 * Zke - Account orders subscription handler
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
 * Jke - Account orders update handler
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
 * eAe - User statistics subscription handler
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
 * tAe - User statistics update handler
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
 * nAe - Account assets subscription handler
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
 * rAe - Account assets update handler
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
 * iAe - Account transaction handler
 */
const iAe = (e: Record<string, unknown>): void => {
  (e.txs as unknown[]).forEach((t) => gE.forEach((n) => n(t)));
};

/**
 * sAe - Pool info subscription handler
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
 * aAe - Pool info update handler
 */
const aAe = (e: Record<string, unknown>): void => {
  const t = id(e.channel as string);
  mS[t] = e.pool_info;
};

/**
 * oAe - Height subscription handler
 */
const oAe = (e: Record<string, unknown>): void => {
  _7 = e.height as number;
  useLighter.setState({
    height: e.height as number,
  });
};

/**
 * lAe - Height update handler
 */
const lAe = (e: Record<string, unknown>): void => {
  _7 = e.height as number;
};

/**
 * cAe - Notification subscription handler
 */
const cAe = (
  e: Record<string, unknown>,
  t?: (notif: unknown) => void,
): void => {
  t && (e.notifs as unknown[]).forEach((n) => t(n));
};

/**
 * uAe - Notification update handler
 */
const uAe = (
  e: Record<string, unknown>,
  t?: (notif: unknown) => void,
): void => {
  t && (e.notifs as unknown[]).forEach((n) => t(n));
};

/**
 * dAe - Reset market data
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
 * id - Extract account index
 */
const id = (e: string): number => {
  const t = Number(e.split(':')[1]);
  return Number.isNaN(t) ? 0 : t;
};

/**
 * Rke - Main message router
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
 * Main message router - External interface
 */
export function handleWebSocketMessage(
  message: WebSocketMessage,
  notificationHandler?: (notif: unknown) => void,
  environment?: string,
): void {
  Rke(message, notificationHandler, environment);
}

/**
 * Reset market data - External interface
 */
export function resetMarketData(marketId: number): void {
  dAe(marketId);
}
