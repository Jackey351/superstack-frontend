/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { createSelector } from 'reselect';
import { OrderBookDetail, PoolInfo } from './types';
import mapValues from 'lodash-es/mapValues';
import mapKeys from 'lodash-es/mapKeys';
import pickBy from 'lodash-es/pickBy';
// createNamedSelector - custom selector naming utility
const createNamedSelector = <T>(name: string, selectorFn: T) => {
  return selectorFn;
};

// @TODO Ade
const Ade = (r: any, c: any) => {
  if (r.length !== 0) throw new Error('not support');
  return {} as Record<string, any>;
};

// Utility functions (mocked based on usage)
const bn = (e: any, t: any) =>
  Math.floor((Number(e) + 0.1 * 10 ** -t) * 10 ** t);
const rl = (e: any, t: any) => Number(e) * 10 ** -t;

const Yve = {};
const tQ = (e: any = Yve) =>
  Object.values(e).reduce(
    (t: any, n: any) => (n.position === 0 || (t[n.market_id] = n), t),
    {},
  );
const Q8 = (e: any) =>
  e &&
  Object.values(e).reduce(
    (t: any, n: any) => (
      n.margin_mode === br.ISOLATED || (t[n.market_id] = n),
      t
    ),
    {},
  );
const nQ = (e: any) =>
  e &&
  Object.values(e).reduce(
    (t: any, n: any) => (n.margin_mode === br.CROSS || (t[n.market_id] = n), t),
    {},
  );

const GX = (e: any) =>
  e
    ? Object.values(e).reduce((t: any, n: any) => n.allocated_margin + t, 0)
    : null;
const $X = (e: any, t: any) => (e === null || t === null ? null : e - t);
const qi = (e: any) => e.market_type === 1;

const br = {
  CROSS: 0,
  ISOLATED: 1,
};

const Dt = {
  Limit: 'limit',
  Liquidation: 'liquidation',
  Market: 'market',
  StopLoss: 'stop-loss',
  StopLossLimit: 'stop-loss-limit',
  TakeProfit: 'take-profit',
  TakeProfitLimit: 'take-profit-limit',
  Twap: 'twap',
  TwapSub: 'twap-sub',
};

const Th = {
  MarkPrice: 'mark-price',
  Na: 'na',
  ParentOrder: 'parent-order',
  Ready: 'ready',
  Twap: 'twap',
};

const ko = 'USD_ASSET_ID'; // USD asset ID constant

// ============================================================================
// PARAMETER SELECTORS
// ============================================================================

const selectAccountIndex = (e: any, t: any) => t.accountIndex;
const selectMarketIdParam = (e: any, t: any) => t.marketId;
const selectAssetIdParam = (e: any, t: any) => t.assetId;
const selectOrderIdParam = (e: any, t: any) => t.orderId;

function Zwe(e: any, t: any) {
  return t?.direction ?? e.preferences.orderDirection;
}

// ============================================================================
// EMPTY DEFAULTS
// ============================================================================

const jQ = {};
const DQ = {};
const Jwe = {};
const eSe = {};
const tSe: any[] = [];

// ============================================================================
// ACCOUNT SELECTORS
// ============================================================================

const selectAccounts = (e: any) => e.accounts;

const selectAccount = createSelector(
  [selectAccounts, selectAccountIndex],
  createNamedSelector('selectAccount', (e: any, t: any) => e[t]),
);

const selectRawPositions = createSelector(
  [selectAccount],
  createNamedSelector('selectRawPositions', (e: any) => e?.positions),
);

const selectPositions = createSelector(
  [selectRawPositions],
  createNamedSelector('selectPositions', (e = {}) =>
    pickBy(e, (t: any) => t.position !== 0),
  ),
);

const selectCrossPositions = createSelector(
  [selectPositions],
  createNamedSelector('selectCrossPositions', Q8),
);

const selectIsolatedPositionsRaw = createSelector(
  [selectRawPositions],
  createNamedSelector('selectIsolatedPositions', nQ),
);

const selectPosition = createSelector(
  [selectPositions, selectMarketIdParam],
  createNamedSelector('selectPosition', (e: any, t: any) => e[t]),
);

const selectPositionCount = createSelector(
  [selectPositions],
  createNamedSelector('selectPositionCount', (e: any) => Object.keys(e).length),
);

const selectRawAssetBalances = createSelector(
  [selectAccount],
  createNamedSelector('selectRawAssetBalances', (e: any) => e?.assetBalances),
);

const selectAssetBalances = createSelector(
  [selectRawAssetBalances],
  createNamedSelector('selectAssetBalances', (e: any) => e ?? DQ),
);

const selectAssetBalance = createSelector(
  [selectAssetBalances, selectAssetIdParam],
  createNamedSelector('selectAssetBalance', (e: any, t: any) => e[t]),
);

const selectActiveOrders = createSelector(
  [selectAccount],
  createNamedSelector('selectActiveOrders', (e: any) => e?.activeOrders ?? jQ),
);

const selectActiveOrdersByMarketId = createSelector(
  [selectActiveOrders, selectMarketIdParam],
  createNamedSelector('selectActiveOrdersByMarketId', (e: any, t: any) => e[t]),
);

const selectActiveOrder = createSelector(
  [selectActiveOrdersByMarketId, selectOrderIdParam],
  createNamedSelector('selectActiveOrder', (e: any, t: any) =>
    e?.find((n: any) => n.order_id === t),
  ),
);

const selectInactiveOrders = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectInactiveOrders',
    (e: any) => e?.inactiveOrders ?? Jwe,
  ),
);

const selectInactiveOrdersByMarketId = createSelector(
  [selectInactiveOrders, selectMarketIdParam],
  createNamedSelector(
    'selectInactiveOrdersByMarketId',
    (e: any, t: any) => e[t],
  ),
);

const selectOrderById = createSelector(
  [
    selectActiveOrders,
    selectInactiveOrders,
    selectMarketIdParam,
    selectOrderIdParam,
  ],
  createNamedSelector('selectOrderById', (e: any, t: any, n: any, r: any) =>
    [...(e[n] ?? []), ...(t[n] ?? [])].find((i: any) => i.order_id === r),
  ),
);

const selectTrades = createSelector(
  [selectAccount],
  createNamedSelector('selectTrades', (e: any) => e?.trades ?? eSe),
);

const selectCollateral = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectCollateral',
    (e: any) => e?.portfolioStats?.collateral ?? null,
  ),
);

const selectMarginMode = createSelector(
  [selectRawPositions, selectMarketIdParam],
  createNamedSelector(
    'selectMarginMode',
    (e: any, t: any) => e?.[t]?.margin_mode ?? br.CROSS,
  ),
);

const selectIsolatedCollateral = createSelector(
  [selectIsolatedPositionsRaw],
  createNamedSelector('selectIsolatedCollateral', GX),
);

const selectCrossCollateral = createSelector(
  [selectCollateral, selectIsolatedCollateral],
  createNamedSelector('selectCrossCollateral', $X),
);

const selectWeeklyVolume = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectWeeklyVolume',
    (e: any) => e?.weeklyVolume ?? null,
  ),
);

const selectDailyVolume = createSelector(
  [selectAccount],
  createNamedSelector('selectDailyVolume', (e: any) => e?.dailyVolume ?? null),
);

const selectMonthlyVolume = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectMonthlyVolume',
    (e: any) => e?.monthlyVolume ?? null,
  ),
);

const selectTotalVolume = createSelector(
  [selectAccount],
  createNamedSelector('selectTotalVolume', (e: any) => e?.totalVolume ?? null),
);

const selectPublicPoolInfo = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectPublicPoolInfo',
    (e: any): PoolInfo => e?.poolInfo,
  ),
);

const selectPositionsLoading = createSelector(
  [selectAccount],
  createNamedSelector('selectPositionsLoading', (e: any) => !e?.positions),
);

createSelector(
  [selectAccount],
  createNamedSelector(
    'selectAssetBalancesLoading',
    (e: any) => !e?.assetBalances,
  ),
);

const selectActiveOrdersLoading = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectActiveOrdersLoading',
    (e: any) => !e?.activeOrders,
  ),
);

const selectInactiveOrdersLoading = createSelector(
  [selectAccount],
  createNamedSelector(
    'selectInactiveOrdersLoading',
    (e: any) => !e?.inactiveOrders,
  ),
);

const selectTradesLoading = createSelector(
  [selectAccount],
  createNamedSelector('selectTradesLoading', (e: any) => !e?.trades),
);

const selectActiveOrderCount = createSelector(
  [selectActiveOrders],
  createNamedSelector(
    'selectActiveOrderCount',
    (e: any) => Object.values(e).flat().length,
  ),
);

const selectCanModifyMarginMode = createSelector(
  [selectPosition, selectActiveOrdersByMarketId],
  createNamedSelector(
    'selectCanModifyMarginMode',
    (e: any, t: any) => !e && !t?.length,
  ),
);

const selectPositionTiedSLOrder = createSelector(
  [selectActiveOrdersByMarketId],
  createNamedSelector('selectPositionTiedSLOrder', (e: any) =>
    e?.find(
      (t: any) =>
        (t.type === Dt.StopLoss || t.type === Dt.StopLossLimit) &&
        t.trigger_status === Th.MarkPrice &&
        t.initial_base_amount === 0,
    ),
  ),
);

const selectPositionTiedTPOrder = createSelector(
  [selectActiveOrdersByMarketId],
  createNamedSelector('selectPositionTiedTPOrder', (e: any) =>
    e?.find(
      (t: any) =>
        (t.type === Dt.TakeProfit || t.type === Dt.TakeProfitLimit) &&
        t.trigger_status === Th.MarkPrice &&
        t.initial_base_amount === 0,
    ),
  ),
);

// ============================================================================
// API SELECTORS
// ============================================================================

const pSe = () => ({
  accountApi: void 0,
  announcementApi: void 0,
  bridgeApi: void 0,
  candlesticksApi: void 0,
  fundingApi: void 0,
  infoApi: void 0,
  notificationApi: void 0,
  orderApi: void 0,
  referralApi: void 0,
  rootApi: void 0,
  transactionApi: void 0,
});

const hSe = (e: any) => e.accountApi;
const mSe = (e: any) => e.rootApi;
const gSe = (e: any) =>
  !!(
    e.rootApi &&
    e.accountApi &&
    e.announcementApi &&
    e.bridgeApi &&
    e.candlesticksApi &&
    e.fundingApi &&
    e.infoApi &&
    e.notificationApi &&
    e.orderApi &&
    e.referralApi &&
    e.transactionApi
  );

// ============================================================================
// PREFERENCE SELECTORS
// ============================================================================

const selectOrderBookGroupBy = (e: any) => e.preferences.orderBookGroupBy;
const selectMarketTradesFilterBy = (e: any) =>
  e.preferences.marketTradesFilterBy;
const selectMaxSlippage = (e: any) => e.preferences.maxSlippage;
const selectPreferences = (e: any) => e.preferences;
const selectIsAmountInBase = (e: any) => e.preferences.isAmountInBase;
const selectPinnedInput = (e: any) => e.preferences.pinnedInput;
const selectDateFormatting = (e: any) => e.preferences.dateFormatting;
const selectFavoriteMarkets = (e: any) => e.preferences.favoriteMarkets;

createSelector(
  [selectFavoriteMarkets],
  createNamedSelector('selectFavoriteMarketsMap', (e: any) =>
    e.reduce((t: any, n: any) => ((t[n] = !0), t), {}),
  ),
);

// ============================================================================
// MARKET DATA SELECTORS
// ============================================================================

const SSe = {
  asks: [],
  bids: [],
};

const CSe = 72057594037927940;

const selectHeight = (e: any) => e.height;
// const selectTrades = (e: any) => e.trades;
const selectNewTrades = (e: any) => e.newTrades;
const selectLiquidationTrades = (e: any) => e.liquidationTrades;
const selectOrderBook = (e: any) => e.orderBook ?? SSe;
const selectOrderBookLoading = (e: any) => !e.orderBook;
const selectPerpsMarketsStats = (e: any) => e.perpsMarketsStats;
const selectSpotMarketsStats = (e: any) => e.spotMarketsStats;
const selectCurrentMarketId = (e: any) => e.currentMarketId;
const selectAssetMetas = (e: any) => e.assetMetas;

const selectSpotOrderBookMetas = createSelector(
  [(e: any) => e.spotOrderBookMetas, selectAssetMetas],
  createNamedSelector('selectSpotOrderBookMetas', (e: any, t: any) =>
    Object.fromEntries(
      Object.entries(e).map(([n, r]: [string, any]) => [
        n,
        {
          ...r,
          base_symbol: t[r.base_asset_id]?.symbol ?? r.symbol,
          quote_symbol: t[r.quote_asset_id]?.symbol ?? 'USD',
        },
      ]),
    ),
  ),
);

const selectPerpsOrderBookMetas = createSelector(
  [(e: any) => e.perpsOrderBookMetas, selectAssetMetas],
  createNamedSelector('selectPerpsOrderBookMetas', (e: any, t: any) =>
    Object.fromEntries(
      Object.entries(e).map(([n, r]: [string, any]) => [
        n,
        {
          ...r,
          base_symbol: t[r.base_asset_id]?.symbol ?? r.symbol,
          quote_symbol: 'USD',
        },
      ]),
    ),
  ),
);

const selectOrderBookMetas = createSelector(
  [selectSpotOrderBookMetas, selectPerpsOrderBookMetas],
  createNamedSelector(
    'selectOrderBookMetas',
    (e: any, t: any): Record<string, OrderBookDetail> => ({
      ...e,
      ...t,
    }),
  ),
);

const selectSpotOrderBookMetasByBaseAssetId = createSelector(
  [selectSpotOrderBookMetas],
  createNamedSelector('selectSpotOrderBookMetasByBaseAssetId', (e: any) =>
    Object.values(e).reduce(
      (t: any, n: any) => (
        n.quote_asset_id === ko && (t[n.base_asset_id] = n),
        t
      ),
      {},
    ),
  ),
);

const selectOrderBookMetasLoading = createSelector(
  [selectOrderBookMetas],
  createNamedSelector(
    'selectOrderBookMetasLoading',
    (e: any) => Object.keys(e).length === 0,
  ),
);

const selectActiveOrderBookMetas = createSelector(
  [selectOrderBookMetas],
  createNamedSelector('selectActiveOrderBookMetas', (e: any) =>
    Object.fromEntries(
      Object.entries(e).filter(([, t]: [string, any]) => t.status === 'active'),
    ),
  ),
);

// createSelector(
//   [selectActiveOrderBookMetas],
//   createNamedSelector('selectNonRwaActiveOrderBookMetas', (e: any) =>
//     Object.fromEntries(
//       Object.entries(e).filter(([, t]: [string, any]) => {
//         const n = t.base_symbol;
//         return !OSe.has(n);
//       }),
//     ),
//   ),
// );

const selectAssetMidPrices = createSelector(
  [selectSpotMarketsStats, selectSpotOrderBookMetas],
  createNamedSelector('selectAssetMidPrices', (e: any, t: any) =>
    Object.values(e).reduce(
      (n: any, { mid_price: r, market_id: i }: any) => (
        (n[t[i].base_asset_id] = r),
        n
      ),
      {
        [ko]: 1,
      },
    ),
  ),
);

const selectOrderBookMeta = createSelector(
  [selectOrderBookMetas, selectMarketIdParam],
  createNamedSelector('selectOrderBookMeta', (e: any, t: any) => e[t]),
);

const selectPerpsOrderBookMeta = createSelector(
  [selectPerpsOrderBookMetas, selectMarketIdParam],
  createNamedSelector('selectPerpsOrderBookMeta', (e: any, t: any) => e[t]),
);

const selectCurrentMarket = createSelector(
  [selectOrderBookMetas, selectCurrentMarketId],
  createNamedSelector(
    'selectCurrentMarket',
    (e: any, t: any): OrderBookDetail => e[t],
  ),
);

const selectCurrentPerpsMarket = createSelector(
  [selectPerpsOrderBookMetas, selectCurrentMarketId],
  createNamedSelector('selectCurrentPerpsMarket', (e: any, t: any) => e[t]),
);

const selectIsMarketSpot = createSelector(
  [selectOrderBookMeta],
  createNamedSelector('selectIsMarketSpot', qi),
);

const selectIsCurrentMarketSpot = createSelector(
  [selectCurrentMarket],
  createNamedSelector('selectIsCurrentMarketSpot', qi),
);

const selectCurrentMarketOrderBookMultiplier = createSelector(
  [selectOrderBookGroupBy, selectCurrentMarketId],
  createNamedSelector(
    'selectCurrentMarketOrderBookMultiplier',
    (e: any, t: any): number => e[t] ?? 1,
  ),
);

const selectCurrentMarketMarketTradesFilterBy = createSelector(
  [selectMarketTradesFilterBy, selectCurrentMarketId],
  createNamedSelector(
    'selectCurrentMarketMarketTradesFilterBy',
    (e: any, t: any) => e[t] ?? 0,
  ),
);

const selectCurrentMarketActiveOrders = createSelector(
  [selectActiveOrders, selectCurrentMarketId],
  createNamedSelector(
    'selectCurrentMarketActiveOrders',
    (e: any, t: any) => e[t],
  ),
);

// ============================================================================
// ORDER BOOK DISPLAY LOGIC
// ============================================================================

const KB = {
  price: 0,
  size: 0,
  userOrderSize: 0,
  userOrderPrice: 0,
  totalBase: 0,
  totalQuote: 0,
  totalPercentageBase: 0,
  totalPercentageQuote: 0,
  progressBase: 0,
  progressQuote: 0,
};

const PSe = (
  e: any,
  t: any,
  n: any,
  r: any,
  i: any,
): {
  asks: {
    px: string;
    sz: string;
  }[];
  bids: {
    px: string;
    sz: string;
  }[];
  wholeSize: [number, number];
} => {
  if (!e || !t) return { asks: [], bids: [], wholeSize: [0, 0] };
  const s = Ade(r ?? [], (b: any) => {
    const w = bn(b.price, t.price_decimals) / n;
    return b.is_ask ? Math.ceil(w) * n : Math.floor(w) * n;
  });
  const a = new Array(i);
  let o = -1;
  for (const b of e.asks) {
    const w = Math.ceil(bn(b.price, t.price_decimals) / n) * n;
    if (o === -1 || a[o].price !== w) {
      if ((o++, o >= i)) break;
      a[o] = {
        ...KB,
        price: w,
        size: Number(b.size),
      };
    } else a[o].size += Number(b.size);
  }

  a.length = Math.min(o + 1, e.asks.length, i);
  const c = new Array(i);
  let u = -1;
  for (const b of e.bids) {
    const w = Math.floor(bn(b.price, t.price_decimals) / n) * n;
    if (u === -1 || c[u].price !== w) {
      if ((u++, u >= i)) break;
      c[u] = {
        ...KB,
        price: w,
        size: Number(b.size),
      };
    } else c[u].size += Number(b.size);
  }
  c.length = Math.min(u + 1, e.bids.length, i);
  const p = Math.max(
    a.reduce((b: any, w: any) => b + w.size, 0),
    c.reduce((b: any, w: any) => b + w.size, 0),
  );
  const f = Math.max(
    a.reduce((b: any, w: any) => b + w.size * rl(w.price, t.price_decimals), 0),
    c.reduce((b: any, w: any) => b + w.size * rl(w.price, t.price_decimals), 0),
  );
  let m = 0,
    g = 0;
  for (let b = 0; b < a.length; b++) {
    const w = Number(a[b].size),
      k = rl(a[b].price, t.price_decimals);
    ((m += w),
      (g += w * k),
      (a[b] = {
        px: k,
        sz: a[b].size,
        userOrderSize:
          s[a[b].price]?.reduce(
            (T: any, I: any) => T + I.remaining_base_amount,
            0,
          ) ?? 0,
        userOrderPrice:
          s[a[b].price]?.reduce(
            (T: any, I: any) => T + I.remaining_base_amount * I.price,
            0,
          ) ?? 0,
        totalBase: m,
        totalQuote: g,
        totalPercentageBase: (m / p) * 100,
        totalPercentageQuote: (g / f) * 100,
        progressBase: (w / m) * 100,
        progressQuote: ((w * k) / g) * 100,
      }));
  }
  let y = 0,
    x = 0;
  for (let b = 0; b < c.length; b++) {
    const w = Number(c[b].size),
      k = rl(c[b].price, t.price_decimals);
    ((y += w),
      (x += w * k),
      (c[b] = {
        px: k,
        sz: w,
        userOrderSize:
          s[c[b].price]?.reduce(
            (T: any, I: any) => T + I.remaining_base_amount,
            0,
          ) ?? 0,
        userOrderPrice:
          s[c[b].price]?.reduce(
            (T: any, I: any) => T + I.remaining_base_amount * I.price,
            0,
          ) ?? 0,
        totalBase: y,
        totalQuote: x,
        totalPercentageBase: (y / p) * 100,
        totalPercentageQuote: (x / f) * 100,
        progressBase: (w / y) * 100,
        progressQuote: ((w * k) / x) * 100,
      }));
  }
  return {
    asks: a,
    bids: c,
    wholeSize: [
      e.bids.reduce((a: any, b: any) => a + Number(b.size), 0),
      e.asks.reduce((a: any, b: any) => a + Number(b.size), 0),
    ],
  };
};

const selectDisplayOrderBook = createSelector(
  [
    selectOrderBook,
    selectCurrentMarket,
    selectCurrentMarketOrderBookMultiplier,
    selectCurrentMarketActiveOrders,
    (e: any, t: any) => t.count,
  ],
  createNamedSelector('selectDisplayOrderBook', PSe),
);

const selectDisplayMarketTrades = createSelector(
  [selectTrades, selectCurrentMarket, selectCurrentMarketMarketTradesFilterBy],
  createNamedSelector('selectDisplayMarketTrades', (e: any, t: any, n: any) =>
    e?.filter((r: any) => bn(r.size, t.size_decimals) > n),
  ),
);

const selectDisplayLiquidationTrades = createSelector(
  [
    selectLiquidationTrades,
    selectCurrentMarket,
    selectCurrentMarketMarketTradesFilterBy,
  ],
  createNamedSelector(
    'selectDisplayLiquidationTrades',
    (e: any, t: any, n: any) =>
      e?.filter((r: any) => bn(r.size, t.size_decimals) > n),
  ),
);

const selectMidPrice = createSelector(
  [selectOrderBook],
  createNamedSelector('selectMidPrice', ({ asks: e, bids: t }: any) =>
    !e.length && !t.length
      ? 0
      : e.length
        ? t.length
          ? (e[0].price + t[0].price) / 2
          : e[0].price
        : t[0].price,
  ),
);

const selectSpread = createSelector(
  [selectOrderBook],
  createNamedSelector('selectSpread', ({ asks: e, bids: t }: any) =>
    Math.max(0, (e[0]?.price ?? 0) - (t[0]?.price ?? 0)),
  ),
);

// ============================================================================
// MARKET STATS SELECTORS
// ============================================================================

const selectPerpsMarketStats = createSelector(
  [selectPerpsMarketsStats, selectMarketIdParam],
  createNamedSelector('selectPerpsMarketStats', (e: any, t: any) => e[t]),
);

const selectSpotMarketStats = createSelector(
  [selectSpotMarketsStats, selectMarketIdParam],
  createNamedSelector('selectSpotMarketStats', (e: any, t: any) => e[t]),
);

const selectCommonMarketStats = createSelector(
  [selectPerpsMarketStats, selectSpotMarketStats],
  createNamedSelector('selectCommonMarketStats', (e: any, t: any) => e ?? t),
);

const selectMarkPrice = createSelector(
  [selectPerpsMarketStats],
  createNamedSelector('selectMarkPrice', (e: any) => e?.mark_price ?? null),
);

const selectCurrentPerpsMarketStats = createSelector(
  [selectPerpsMarketsStats, selectCurrentMarketId],
  createNamedSelector(
    'selectCurrentPerpsMarketStats',
    (e: any, t: any) => e[t],
  ),
);

const selectCurrentMarketMarkPrice = createSelector(
  [selectCurrentPerpsMarketStats],
  createNamedSelector(
    'selectCurrentMarketMarkPrice',
    (e: any) => e?.mark_price ?? null,
  ),
);

const selectLastTradePrice = createSelector(
  [selectCommonMarketStats],
  createNamedSelector(
    'selectLastTradePrice',
    (e: any) => e?.last_trade_price ?? null,
  ),
);

const selectDailyPriceChange = createSelector(
  [selectCommonMarketStats],
  createNamedSelector(
    'selectDailyPriceChange',
    (e: any) => e?.daily_price_change ?? null,
  ),
);

const selectCurrentMarketOpenInterest = createSelector(
  [selectCurrentPerpsMarketStats],
  createNamedSelector(
    'selectCurrentMarketOpenInterest',
    (e: any) => e?.open_interest ?? null,
  ),
);

const selectOpenInterestLimit = createSelector(
  [selectCurrentPerpsMarketStats],
  createNamedSelector('selectOpenInterestLimit', (e: any) => {
    const t = e?.open_interest_limit ?? null;
    const n = t && t < CSe ? t : void 0;
    return n !== void 0 ? n / 10 ** 6 : null;
  }),
);

const selectIsCurrentMarketReduceOnly = createSelector(
  [selectCurrentMarket],
  createNamedSelector(
    'selectIsCurrentMarketReduceOnly',
    (e: any) => e?.market_config?.force_reduce_only ?? !1,
  ),
);

const selectIsCurrentMarketLiquidationMode = createSelector(
  [selectCurrentMarket],
  createNamedSelector(
    'selectIsCurrentMarketLiquidationMode',
    (e: any) => !!e.market_config.liquidation_mode,
  ),
);

const selectIsOpenInterestLimitReached = createSelector(
  [selectCurrentMarketOpenInterest, selectOpenInterestLimit],
  createNamedSelector(
    'selectIsOpenInterestLimitReached',
    (e: any, t: any) => e !== null && t !== null && e * 2 >= t,
  ),
);

// ============================================================================
// DEPTH CHART
// ============================================================================

// const selectDepthChartData = createSelector(
//   [selectOrderBook, selectMidPrice],
//   createNamedSelector('selectDepthChartData', (e: any, t: any) => {
//     const n = {
//       prices: [],
//       asksDepth: [],
//       bidsDepth: [],
//       maxDepth: 0,
//     };
//     if (!e) return n;
//     const { bids: r, asks: i } = e;
//     const s = r.filter((u: any) => u.price >= t * 0.9);
//     const a = i.filter((u: any) => u.price <= t * 1.1);
//     const o = Math.max(
//       (a[a.length - 1]?.price ?? 0) - t,
//       t - (s[s.length - 1]?.price ?? 0),
//     );
//     if (r.length !== 0 && t) {
//       const u = t - o;
//       const p = YB(
//         s.filter((f: any) => f.price >= u),
//         u,
//       );
//       ((n.prices = p.map((f: any) => f.x)),
//         (n.bidsDepth = p.map((f: any) => f.y)));
//     }
//     if (i.length !== 0 && t) {
//       const u = t + o;
//       const p = YB(
//         a.filter((f: any) => f.price <= u),
//         u,
//       );
//       ((n.prices = n.prices.concat(p.map((f: any) => f.x))),
//         (n.asksDepth = Array.from({
//           length: n.prices.length - p.length,
//         }).concat(p.map((f: any) => f.y))));
//     }
//     const c = Math.max(
//       a.reduce((u: any, p: any) => u + p.size, 0),
//       s.reduce((u: any, p: any) => u + p.size, 0),
//     );
//     return ((n.maxDepth = c > 1 ? Math.ceil(c) : c), n);
//   }),
// );

const YB = (e: any, t: any) => {
  if (e.length === 0) return [];
  const n = [];
  let r = 0;
  for (let i = 0; i < e.length; i += 1)
    ((r = r + e[i].size),
      n.push({
        x: e[i].price,
        y: r,
      }));
  return (
    t < e[e.length - 1].price
      ? n.push({
          x: t,
          y: r,
        })
      : t > e[0].price &&
        n.unshift({
          x: t,
          y: r,
        }),
    n.slice().sort((i: any, s: any) => i.x - s.x)
  );
};

// ============================================================================
// MARKET HIGHLIGHTS
// ============================================================================

const selectMarketHighlightStats = createSelector(
  [selectActiveOrderBookMetas, selectPerpsMarketsStats],
  createNamedSelector('selectMarketHighlightStats', (e: any, t: any) => {
    const n = Object.values(e).flatMap((o: any) => {
      const c = t[o.market_id];
      return c
        ? [
            {
              meta: o,
              stats: c,
            },
          ]
        : [];
    });
    const r = n
      .sort((o: any, c: any) => c.stats.open_interest - o.stats.open_interest)
      .slice(0, 3);
    const i = n.sort(
      (o: any, c: any) =>
        c.stats.daily_price_change - o.stats.daily_price_change,
    );
    const s = i.slice(0, 3);
    const a = i.slice(-3).reverse();
    return {
      topGainers: s,
      topLosers: a,
      topOpenInterest: r,
    };
  }),
);

const KC = (e: any, t: any) => {
  return mapValues(pickBy(e, t), (n: any) => n.mark_price);
};
const Io = (e: any, t: any) => e.position * (t - e.avg_entry_price) * e.sign;
const Ey = (e: any, t: any) => {
  return t
    ? Object.entries(t).reduce((n, [r, i]) => {
        const s = e[r];
        return s === void 0 ? n : n + Io(i, s);
      }, 0)
    : null;
};

const selectPositionsMarkPrices = createSelector(
  [selectPositions, selectPerpsMarketsStats],
  createNamedSelector('selectPositionsMarkPrices', (e: any, t: any) => {
    return KC(t, ({ market_id: n }: any) => !!e[n]?.position);
  }),
);

const selectTotalUnrealizedPnl = createSelector(
  [selectPositionsMarkPrices, selectRawPositions],
  createNamedSelector('selectTotalUnrealizedPnl', Ey),
);

// ============================================================================
// EXPORTS
// ============================================================================

export {
  // Parameter selectors
  selectAccountIndex,
  selectMarketIdParam,
  selectAssetIdParam,
  selectOrderIdParam,
  Zwe,

  // Account selectors
  selectAccounts,
  selectAccount,
  selectRawPositions,
  selectPositions,
  selectCrossPositions,
  selectIsolatedPositionsRaw,
  selectPosition,
  selectPositionCount,
  selectRawAssetBalances,
  selectAssetBalances,
  selectAssetBalance,
  selectActiveOrders,
  selectActiveOrdersByMarketId,
  selectActiveOrder,
  selectInactiveOrders,
  selectInactiveOrdersByMarketId,
  selectOrderById,
  selectTrades,
  selectCollateral,
  selectMarginMode,
  selectIsolatedCollateral,
  selectCrossCollateral,
  selectWeeklyVolume,
  selectDailyVolume,
  selectMonthlyVolume,
  selectTotalVolume,
  selectPublicPoolInfo,
  selectPositionsLoading,
  selectActiveOrdersLoading,
  selectInactiveOrdersLoading,
  selectTradesLoading,
  selectActiveOrderCount,
  selectCanModifyMarginMode,
  selectPositionTiedSLOrder,
  selectPositionTiedTPOrder,

  // API selectors
  pSe,
  hSe,
  mSe,
  gSe,

  // Preference selectors
  selectOrderBookGroupBy,
  selectMarketTradesFilterBy,
  selectMaxSlippage,
  selectPreferences,
  selectIsAmountInBase,
  selectPinnedInput,
  selectDateFormatting,
  selectFavoriteMarkets,

  // Market data selectors
  selectHeight,
  selectOrderBook,
  selectOrderBookLoading,
  selectPerpsMarketsStats,
  selectSpotMarketsStats,
  selectCurrentMarketId,
  selectAssetMetas,
  selectSpotOrderBookMetas,
  selectPerpsOrderBookMetas,
  selectOrderBookMetas,
  selectSpotOrderBookMetasByBaseAssetId,
  selectOrderBookMetasLoading,
  selectActiveOrderBookMetas,
  selectAssetMidPrices,
  selectOrderBookMeta,
  selectPerpsOrderBookMeta,
  selectCurrentMarket,
  selectCurrentPerpsMarket,
  selectIsMarketSpot,
  selectIsCurrentMarketSpot,
  selectCurrentMarketOrderBookMultiplier,
  selectCurrentMarketMarketTradesFilterBy,
  selectCurrentMarketActiveOrders,

  // Display selectors
  selectDisplayOrderBook,
  selectDisplayMarketTrades,
  selectDisplayLiquidationTrades,
  selectMidPrice,
  selectSpread,

  // Market stats selectors
  selectPerpsMarketStats,
  selectSpotMarketStats,
  selectCommonMarketStats,
  selectMarkPrice,
  selectCurrentPerpsMarketStats,
  selectCurrentMarketMarkPrice,
  selectLastTradePrice,
  selectDailyPriceChange,
  selectCurrentMarketOpenInterest,
  selectOpenInterestLimit,
  selectIsCurrentMarketReduceOnly,
  selectIsCurrentMarketLiquidationMode,
  selectIsOpenInterestLimitReached,

  // Chart selectors
  // selectDepthChartData,
  selectMarketHighlightStats,

  // Trade selectors
  selectNewTrades,
  selectLiquidationTrades,
  selectTotalUnrealizedPnl,
  selectPositionsMarkPrices,
};
