import { subscribeWsUpdate } from './index';

export function createOrderbookWebSocket(params: {
  assetId: string;
  nSigFigs: string | number | null;
  mantissa: string | number | null;
}) {
  return subscribeWsUpdate(
    'l2book',
    {
      type: 'l2book',
      market_id: params.assetId,
      n_sig_figs: params.nSigFigs,
      mantissa: params.mantissa,
      exchange: 'hyperliquid',
    },
    (msg) => {
      try {
        if (msg.message.market_id === params.assetId) {
          return true;
        }
        return false;
      } catch (e) {
        console.error('[createOrderbookWebSocket] error', e);
        return false;
      }
    },
  );
}

export function createDepthWebSocket(params: { assetId: string }) {
  return subscribeWsUpdate(
    'bookdiff',
    {
      type: 'bookdiff',
      market_id: params.assetId,
      exchange: 'hyperliquid',
      depth_percentage: 5,
    },
    (msg) => {
      try {
        if (msg.message.market_id === params.assetId) {
          return true;
        }
        return false;
      } catch (e) {
        console.error('[createDepthWebSocket] error', e);
        return false;
      }
    },
  );
}

export function createCandleWebSocket(params: {
  poolAddress: string;
  chain: 'solana' | 'hyperevm' | 'hypercore';
}) {
  return subscribeWsUpdate('pool_trades', {
    subscription_type: 'pool_trades',
    filters: { poolTradeFilters: params },
  });
}

// export function createPerpsCandleWebSocket(params: {
//   perpId: string;
//   interval: string;
// }) {
//   return subscribeWsUpdate('perp_candle_update', {
//     subscription_type: 'perp_candles',
//     filters: { perpCandleFilters: params },
//   });
// }

// export function createSpotMetaDataWebsocket(params: {
//   poolAddress: string;
//   tokenMint: string;
// }) {
//   return subscribeWsUpdate('token_update', {
//     subscription_type: 'token_update',
//     filters: params,
//   });
// }

// export function createSpotTradesWebsocket(params: {
//   poolAddress: string | null;
//   tokenMint: string;
//   makerType: string | null;
//   minUsdAmount: number | null;
//   maxUsdAmount: number | null;
//   makerAddress: string | null;
// }) {
//   return subscribeWsUpdate('trade_update', {
//     subscription_type: 'trade_update',
//     filters: params,
//   });
// }
