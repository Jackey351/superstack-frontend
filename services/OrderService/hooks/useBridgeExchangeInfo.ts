// import { BRIDGE_SLIPPAGE, SOL_DECIMALS, USD_DECIMALS } from '@/constants';
// import { BaseToken, IOrderServiceContext } from '../types';
// import { useBalance } from '@/hooks/use-balance';
// import BigNumber from 'bignumber.js';

// export function useBridgeExchangeInfo(
//   currentPayToken: IOrderServiceContext['currentPayToken'],
//   currentBaseToken: IOrderServiceContext['currentBaseToken'],
//   expectedBaseToken: IOrderServiceContext['currentBaseToken'],
//   form: IOrderServiceContext['form'],
// ) {
//   const {
//     hyperUsdcBalance,
//     hypeBalance,
//     solBalance,
//     solanaUsdcBalance,
//     hyperSpotBalance,
//   } = useBalance();
//   const payAmountInNative = form.watch('payAmountInNative');
//   const leverage = form.watch('leverage');
//   const solMarketPriceInUSD = currentBaseToken.currentPriceInUSD;
//   const targetMarketPriceInUSD = expectedBaseToken.currentPriceInUSD;

//   if (currentPayToken.symbol !== 'SOL') {
//     return null;
//   }

//   let targetAmountToReceiveInNative = new BigNumber(payAmountInNative)
//     .times(solMarketPriceInUSD)
//     .div(targetMarketPriceInUSD)
//     .div(leverage)
//     .times(1 + BRIDGE_SLIPPAGE);
//   // const position = positionsData.find(
//   //   (p) => p.position.coin.toLowerCase() === tokenId.toLowerCase(),
//   // )?.position;
//   // if (isLong && Number(position?.szi) < 0) {
//   //   finalExchangedPayTokenAmountInNative = finalExchangedPayTokenAmountInNative.minus(new BigNumber(position?.szi || '0').abs());
//   // } else if (!isLong && Number(position?.szi) > 0) {
//   //   finalExchangedPayTokenAmountInNative = finalExchangedPayTokenAmountInNative.minus(new BigNumber(position?.szi || '0').abs());
//   // }
//   targetAmountToReceiveInNative = targetAmountToReceiveInNative.minus(
//     new BigNumber(
//       {
//         [BaseToken.SOL]: solBalance,
//         [BaseToken.HYPE]: hypeBalance,
//         [BaseToken.HyperliquidUSDC]: hyperUsdcBalance,
//         [BaseToken.SolanaUSDC]: solanaUsdcBalance,
//         [BaseToken.HyperSpotUSDC]: hyperSpotBalance,
//       }[expectedBaseToken.symbol],
//     ),
//   );
//   if (targetAmountToReceiveInNative.isLessThanOrEqualTo(0)) {
//     targetAmountToReceiveInNative = BigNumber(0);
//   }
//   if (
//     targetAmountToReceiveInNative.isGreaterThan(0) &&
//     targetAmountToReceiveInNative.isLessThan(1) &&
//     expectedBaseToken.symbol === BaseToken.HyperliquidUSDC
//   ) {
//     targetAmountToReceiveInNative = BigNumber(1);
//   }

//   const solAmountToExchangedInNative = targetAmountToReceiveInNative
//     .times(targetMarketPriceInUSD)
//     .div(solMarketPriceInUSD);

//   // useEffect(() => {
//   //   setPositionsData((prev) => {
//   //     if (isEqual(prev, hyperliquidAccountInfo?.assetPositions)) {
//   //       return prev;
//   //     }
//   //     return hyperliquidAccountInfo?.assetPositions ?? [];
//   //   });
//   // }, [hyperliquidAccountInfo]);

//   return {
//     solAmountToExchangedInNative: solAmountToExchangedInNative.isNaN()
//       ? undefined
//       : solAmountToExchangedInNative
//           .decimalPlaces(SOL_DECIMALS, BigNumber.ROUND_DOWN)
//           .toNumber(),
//     targetAmountToReceiveInNative: targetAmountToReceiveInNative.isNaN()
//       ? undefined
//       : targetAmountToReceiveInNative
//           .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_UP)
//           .toNumber(),
//     targetTokenSymbol: expectedBaseToken.symbol,
//   };
// }
