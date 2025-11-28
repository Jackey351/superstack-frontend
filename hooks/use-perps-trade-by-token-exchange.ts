import { SOL_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';

// const SLIPPAGE_PERCENTAGE = 0.1;

export interface UsePerpsTradeByTokenExchangeParams {
  tokenId: string;
  payAmountInNative: string;
  payTokenDecimals: number;
  payTokenMarketPriceInUSD: string;
  receiveTokenMarketPriceInUSD: string;
  receiveTokenDecimals: number;
  receiveTokenBalanceInNative: string;
  leverage: number;
  isLong: boolean;
}
export function usePerpsTradeByTokenExchange({
  // tokenId,
  payAmountInNative,
  // payTokenDecimals,
  payTokenMarketPriceInUSD,
  receiveTokenMarketPriceInUSD,
  // receiveTokenDecimals,
  receiveTokenBalanceInNative,
  leverage,
  // isLong,
}: UsePerpsTradeByTokenExchangeParams) {
  // const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();
  // const [positionsData, setPositionsData] = useState<AssetPosition[]>([]);

  const finalExchangedReceiveTokenAmountInNative = useMemo(() => {
    let receiveTokenAmountInUSD = new BigNumber(payAmountInNative)
      .times(payTokenMarketPriceInUSD)
      .div(receiveTokenMarketPriceInUSD);
    receiveTokenAmountInUSD = new BigNumber(receiveTokenAmountInUSD).div(
      leverage,
    );
    // .times(1 + SLIPPAGE_PERCENTAGE);
    // const position = positionsData.find(
    //   (p) => p.position.coin.toLowerCase() === tokenId.toLowerCase(),
    // )?.position;
    // if (isLong && Number(position?.szi) < 0) {
    //   finalExchangedPayTokenAmountInNative = finalExchangedPayTokenAmountInNative.minus(new BigNumber(position?.szi || '0').abs());
    // } else if (!isLong && Number(position?.szi) > 0) {
    //   finalExchangedPayTokenAmountInNative = finalExchangedPayTokenAmountInNative.minus(new BigNumber(position?.szi || '0').abs());
    // }
    let finalExchangedReceiveTokenAmountInNative =
      receiveTokenAmountInUSD.minus(
        new BigNumber(receiveTokenBalanceInNative).times(
          receiveTokenMarketPriceInUSD,
        ),
      );
    if (finalExchangedReceiveTokenAmountInNative.isLessThanOrEqualTo(0)) {
      return BigNumber(0);
    }
    if (
      finalExchangedReceiveTokenAmountInNative.isGreaterThan(0) &&
      finalExchangedReceiveTokenAmountInNative.isLessThan(1)
    ) {
      finalExchangedReceiveTokenAmountInNative = BigNumber(1);
    }
    return finalExchangedReceiveTokenAmountInNative;
  }, [
    leverage,
    payAmountInNative,
    payTokenMarketPriceInUSD,
    receiveTokenBalanceInNative,
    receiveTokenMarketPriceInUSD,
  ]);
  const finalExchangedPayTokenAmountInNative = useMemo(() => {
    return finalExchangedReceiveTokenAmountInNative
      .times(receiveTokenMarketPriceInUSD)
      .div(payTokenMarketPriceInUSD);
  }, [
    finalExchangedReceiveTokenAmountInNative,
    payTokenMarketPriceInUSD,
    receiveTokenMarketPriceInUSD,
  ]);

  // useEffect(() => {
  //   setPositionsData((prev) => {
  //     if (isEqual(prev, hyperliquidAccountInfo?.assetPositions)) {
  //       return prev;
  //     }
  //     return hyperliquidAccountInfo?.assetPositions ?? [];
  //   });
  // }, [hyperliquidAccountInfo]);

  return {
    finalExchangedReceiveTokenAmountInNative:
      finalExchangedReceiveTokenAmountInNative.isNaN()
        ? undefined
        : finalExchangedReceiveTokenAmountInNative
            .decimalPlaces(2, BigNumber.ROUND_DOWN)
            .toNumber(),
    finalExchangedPayTokenAmountInNative:
      finalExchangedPayTokenAmountInNative.isNaN()
        ? undefined
        : finalExchangedPayTokenAmountInNative
            .decimalPlaces(SOL_DECIMALS, BigNumber.ROUND_UP)
            .toNumber(),
  };
}
