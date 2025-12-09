import { UseTradeCalculatorParams } from '@/services/OrderService/hooks/use-trade-calculator';
import { useMemo } from 'react';
import { useTradeCalculator as useTradeCalculatorHook } from '@/services/OrderService/hooks/use-trade-calculator';
import {
  IOrderServiceContext,
  TokenChain,
  OrderType,
  TradeAction,
  TokenView,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { formatPerpsPrice, formatPerpsSize } from '@/lib/perpsPriceFormatter';
import BigNumber from 'bignumber.js';
import {
  useTradeTPSLCalculator,
  UseTradeTPSLCalculatorParams,
} from '@/services/OrderService/hooks/use-trade-tpsl-calculator';

export function useTradeCalculator({
  source,
  orderType,
  tradeAction,
  payToken,
  receiveToken,
  form,
  tpsl,
}: {
  source: string;
  orderType: OrderType;
  tradeAction: TradeAction;
  payToken: TokenView;
  receiveToken: TokenView;
  form: IOrderServiceContext['form'];
  tpsl?: {
    entryPriceInUSD?: string;
    positionAmountInUSD?: string;
  };
}) {
  const receivePriceInUSD = form.watch('core.receive.priceInUSD');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const isOpenPosition = tradeAction.intent === TradeIntent.Open;

  const useTradeCalculatorParams = useMemo<UseTradeCalculatorParams>(() => {
    const params: Omit<UseTradeCalculatorParams, 'form'> = {
      tokenId: `${payToken.symbol}(${payToken.chain}):${receiveToken.symbol}(${receiveToken.chain})`,
      source,
      isOpenPosition,
      orderType,
      leverage: isOpenPosition ? receiveToken.leverage : payToken.leverage,
      payMarketPriceInUSD: payToken.currentPriceInUSD,
      payMarketMarketCapInUSD: payToken.currentMarketCapInUSD,
      payBalanceAmountInNative: payToken.balanceInNative,
      receiveBalanceAmountInNative: receiveToken.balanceInNative,
      payDecimals: payToken.sizeDecimals,
      receiveMarketPriceInUSD: receiveToken.currentPriceInUSD,
      receiveMarketMarketCapInUSD: receiveToken.currentMarketCapInUSD,
      receiveDecimals: receiveToken.sizeDecimals,
      customFormatter: {
        'core.pay.priceInUSD':
          ![TokenChain.HyperCore, TokenChain.HyperPerps].includes(
            payToken.chain,
          ) || isOpenPosition
            ? undefined
            : (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  payToken.sizeDecimals,
                  payToken.chain === TokenChain.HyperPerps,
                ),
        'core.receive.priceInUSD':
          [TokenChain.HyperCore, TokenChain.HyperPerps].includes(
            receiveToken.chain,
          ) && isOpenPosition
            ? (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                )
            : undefined,
        'core.pay.amountInNative': [
          TokenChain.HyperCore,
          TokenChain.HyperPerps,
        ].includes(payToken.chain)
          ? (value: BigNumber) => formatPerpsSize(value, payToken.sizeDecimals)
          : undefined,
        'core.pay.amountInNativeDecimals': [
          TokenChain.HyperCore,
          TokenChain.HyperPerps,
        ].includes(payToken.chain)
          ? (value: BigNumber) =>
              BigNumber(
                formatPerpsSize(
                  value.div(10 ** payToken.sizeDecimals),
                  payToken.sizeDecimals,
                ),
              )
                .times(10 ** payToken.sizeDecimals)
                .decimalPlaces(0)
                .toString()
          : undefined,
        'core.receive.amountInNative': [
          TokenChain.HyperCore,
          TokenChain.HyperPerps,
        ].includes(receiveToken.chain)
          ? (value: BigNumber) =>
              formatPerpsSize(value, receiveToken.sizeDecimals)
          : undefined,
        'core.receive.amountInNativeDecimals': [
          TokenChain.HyperCore,
          TokenChain.HyperPerps,
        ].includes(receiveToken.chain)
          ? (value: BigNumber) =>
              BigNumber(
                formatPerpsSize(
                  value.div(10 ** receiveToken.sizeDecimals),
                  receiveToken.sizeDecimals,
                ),
              )
                .times(10 ** receiveToken.sizeDecimals)
                .decimalPlaces(0)
                .toString()
          : undefined,
      },
    };
    return { ...params, form } as unknown as UseTradeCalculatorParams;
  }, [
    form,
    isOpenPosition,
    orderType,
    payToken.balanceInNative,
    payToken.chain,
    payToken.currentMarketCapInUSD,
    payToken.currentPriceInUSD,
    payToken.leverage,
    payToken.sizeDecimals,
    payToken.symbol,
    receiveToken.balanceInNative,
    receiveToken.chain,
    receiveToken.currentMarketCapInUSD,
    receiveToken.currentPriceInUSD,
    receiveToken.leverage,
    receiveToken.sizeDecimals,
    receiveToken.symbol,
    source,
  ]);
  const calculator = useTradeCalculatorHook(useTradeCalculatorParams);

  const useTradeTPSLCalculatorParams =
    useMemo<UseTradeTPSLCalculatorParams>(() => {
      const params: Omit<UseTradeTPSLCalculatorParams, 'form'> = {
        customFormatter: [TokenChain.HyperCore, TokenChain.HyperPerps].includes(
          receiveToken.chain,
        )
          ? {
              'tpsl.tp.priceInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
              'tpsl.sl.priceInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
              'tpsl.tp.gainInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
              'tpsl.sl.lossInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
              'tpsl.sl.triggerPriceInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
              'tpsl.tp.triggerPriceInUSD': (value: BigNumber) =>
                formatPerpsPrice(
                  value,
                  receiveToken.sizeDecimals,
                  receiveToken.chain === TokenChain.HyperPerps,
                ),
            }
          : {},
        tpslConfig: {
          entryPriceInUSD: tpsl?.entryPriceInUSD
            ? tpsl.entryPriceInUSD
            : orderType === OrderType.LIMIT
              ? receivePriceInUSD
              : receiveToken.currentPriceInUSD,
          payAmountInUSD: tpsl?.positionAmountInUSD
            ? tpsl.positionAmountInUSD
            : payAmountInUSD,
          isLongOrder: tradeAction.side === TradeSide.Long,
          leverage: isOpenPosition ? receiveToken.leverage : payToken.leverage,
        },
      };
      return { ...params, form } as unknown as UseTradeTPSLCalculatorParams;
    }, [
      form,
      isOpenPosition,
      orderType,
      payAmountInUSD,
      payToken.leverage,
      receivePriceInUSD,
      receiveToken.chain,
      receiveToken.currentPriceInUSD,
      receiveToken.leverage,
      receiveToken.sizeDecimals,
      tpsl?.entryPriceInUSD,
      tpsl?.positionAmountInUSD,
      tradeAction.side,
    ]);

  const tpslCalculator = useTradeTPSLCalculator(useTradeTPSLCalculatorParams);

  return {
    ...calculator,
    ...tpslCalculator,
    payPriceInUSDFormatter:
      useTradeCalculatorParams.customFormatter?.['core.pay.priceInUSD'],
    receivePriceInUSDFormatter:
      useTradeCalculatorParams.customFormatter?.['core.receive.priceInUSD'],
  };
}
