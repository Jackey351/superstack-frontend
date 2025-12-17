import {
  spotAssetAtom,
  spotMetaCtxsByCoinNameAtom,
} from '@/context/hyperliquid/useWebDataCtxs';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
// import { truthy } from '@/lib/utils';
// import { TokenChain } from '@/services/OrderService/types';
// import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
// import BigNumber from 'bignumber.js';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { creditPositionsAtom } from '../atoms';
// import { AccountTokenChain } from './useAccountTokenList';

export function useCollateralTokenList() {
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const creditPositions = useAtomValue(creditPositionsAtom);
  const spotMetaCtxs = useAtomValue(spotMetaCtxsByCoinNameAtom);
  const btcMetaCtx = useMemo(() => spotMetaCtxs?.['UBTC'], [spotMetaCtxs]);
  const spotAsset = useAtomValue(spotAssetAtom);

  return useMemo(() => {
    return [];
    // return creditPositions.positions
    //   .map((position) => {
    //     if (!position.collateral_assets[CollateralAsset.HypercoreSpotBTC]) {
    //       return null;
    //     }
    //     const universeName = btcMetaCtx?.universe?.[0].name;

    //     if (!universeName) {
    //       return null;
    //     }

    //     const token = getHyperliquidCoinInfo({
    //       universeName: universeName,
    //       chain: TokenChain.HyperCore,
    //       hyperCoreMarketData,
    //       spotBalances: [],
    //     });

    //     const amountNative = BigNumber(
    //       position.collateral_assets[CollateralAsset.HypercoreSpotBTC].amount,
    //     );

    //     if (!token) {
    //       return null;
    //     }

    //     const detail = spotAsset?.[universeName];
    //     const displayAmount = amountNative.toString();

    //     let dayChange: undefined | number;
    //     if (!detail || !detail.prevDayPx) {
    //       dayChange = undefined;
    //     } else {
    //       const prevDayValue =
    //         Number(displayAmount ?? 0) * Number(detail.prevDayPx ?? 0);
    //       dayChange =
    //         Number(displayAmount ?? 0) * Number(detail.midPx ?? 0) -
    //         prevDayValue;
    //     }

    //     return {
    //       id: `hypercore-${token.address}`,
    //       address: token.address,
    //       universeName: token.universeName,
    //       displaySymbol: token.displaySymbol,
    //       name: token.symbol,
    //       symbol: token.symbol,
    //       decimals: token.priceDecimals,
    //       displayAmount: amountNative.toString(),
    //       amountUSD: amountNative.times(token.currentPriceInUSD).toString(),
    //       amount: amountNative.times(10 ** token.sizeDecimals).toString(),
    //       chain: AccountTokenChain.HYPERCORE,
    //       imageUrl: token.imageUrl,
    //       usdPrice: Number(token.currentPriceInUSD),
    //       dayChange,
    //     };
    //   })
    //   .filter(truthy);
  }, [
    creditPositions.positions,
    btcMetaCtx?.universe,
    hyperCoreMarketData,
    spotAsset,
  ]);
}
