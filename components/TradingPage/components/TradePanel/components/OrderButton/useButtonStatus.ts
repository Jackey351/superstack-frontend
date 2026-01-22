import { PERPS_MIN_ORDER_SIZE_IN_USD } from '@/constants';
import { useActiveWallet } from '@/context/wallet';
import { isValidNumber } from '@/lib/isValidNumber';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import {
  TokenChain,
  OrderType,
  BaseToken,
} from '@/services/OrderService/types';
import { calcPerpsScaleTradeOrders } from '@/services/OrderService/utils/calcScaleTradeOrders';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useReduceOnlyCap } from '../ReduceOnly/useReduceOnlyCap';
import { AccountMode } from 'superstack-wallet-sdk';

export function useButtonStatus() {
  const { wallet } = useActiveWallet();
  const {
    form,
    tradingToken,
    payToken,
    receiveToken,
    isOpenPosition,
    orderType,
    isLongOrder,
    tradeAction,
  } = useOrderService();
  const t = useTranslations();
  const leverage = tradingToken.leverage;
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const payMarginInNative = form.watch('core.pay.marginInNative');
  const payAmountInPercentOfBalance = form.watch(
    'core.pay.amountInPercentageOfBalance',
  );
  const payMarginInPercentOfBalance = form.watch(
    'core.pay.marginInPercentageOfBalance',
  );
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const stopLossTriggerPriceInUSD = form.watch('tpsl.sl.triggerPriceInUSD');
  const stopLossPriceInUSD = form.watch('tpsl.sl.priceInUSD');
  const takeProfitTriggerPriceInUSD = form.watch('tpsl.tp.triggerPriceInUSD');
  const takeProfitPriceInUSD = form.watch('tpsl.tp.priceInUSD');
  const scaleValues = form.watch('hyperliquid.scale');
  const twapValues = form.watch('hyperliquid.twap');
  const reduceOnly = form.watch('hyperliquid.reduceOnly');
  const { capInUSD, hasOppositePosition } = useReduceOnlyCap(reduceOnly);

  const finalPayAmountInNative =
    tradingToken.chain === TokenChain.HyperPerps
      ? payMarginInNative
      : payAmountInNative;
  const finalPayAmountInPercentOfBalance =
    tradingToken.chain === TokenChain.HyperPerps
      ? payMarginInPercentOfBalance
      : payAmountInPercentOfBalance;

  let disabled = false;
  let buttonText = '';
  let buttonVariant: 'green' | 'red' = 'green';
  if (tradingToken.chain === TokenChain.HyperPerps) {
    buttonText = isOpenPosition
      ? isLongOrder
        ? t('Long')
        : t('Short')
      : t('Close');
    buttonVariant = isOpenPosition ? (isLongOrder ? 'green' : 'red') : 'red';
  } else {
    buttonText = isOpenPosition ? t('Buy') : t('Sell');
    buttonVariant = isOpenPosition ? 'green' : 'red';
  }

  if (
    (wallet?.accountMode === AccountMode.Unified &&
      [BaseToken.HyperSpotUSDE, BaseToken.HyperSpotUSDH].includes(
        payToken.id as BaseToken,
      )) ||
    [BaseToken.HyperSpotUSDE, BaseToken.HyperSpotUSDH].includes(
      receiveToken.id as BaseToken,
    )
  ) {
    disabled = true;
    buttonText = 'Not available in Unified Mode';
  } else if (
    wallet?.accountMode === AccountMode.Unified &&
    !tradingToken.availableUnifiedModeOrderTypes[tradeAction.intent].includes(
      orderType,
    )
  ) {
    disabled = true;
  } else if (
    !isValidNumber(finalPayAmountInNative) ||
    !isValidNumber(receiveAmountInNative)
  ) {
    disabled = true;
  } else if (
    isOpenPosition &&
    reduceOnly &&
    !hasOppositePosition &&
    isValidNumber(payAmountInUSD) &&
    BigNumber(payAmountInUSD).gt(0)
  ) {
    disabled = true;
    buttonText = t('Reduce only too large');
  } else if (
    isOpenPosition &&
    reduceOnly &&
    hasOppositePosition &&
    capInUSD &&
    isValidNumber(payAmountInUSD) &&
    BigNumber(payAmountInUSD).gt(capInUSD)
  ) {
    disabled = true;
    buttonText = t('Reduce only too large');
  } else if (!isOpenPosition && !tradingToken.hasPosition) {
    disabled = true;
    buttonText = t('No Position');
  } else if (
    BigNumber(finalPayAmountInPercentOfBalance).isGreaterThan(100) &&
    ![
      OrderType.STOP_MARKET,
      OrderType.STOP_LIMIT,
      OrderType.TAKE_PROFIT_MARKET,
      OrderType.TAKE_PROFIT_LIMIT,
    ].includes(orderType)
  ) {
    disabled = true;
    buttonText = t('Insufficient balance');
  } else if (
    orderType === OrderType.STOP_MARKET &&
    BigNumber(stopLossTriggerPriceInUSD).isNaN()
  ) {
    disabled = true;
  } else if (
    orderType === OrderType.STOP_LIMIT &&
    (BigNumber(stopLossTriggerPriceInUSD).isNaN() ||
      BigNumber(stopLossPriceInUSD).isNaN())
  ) {
    disabled = true;
  } else if (
    orderType === OrderType.TAKE_PROFIT_MARKET &&
    BigNumber(takeProfitTriggerPriceInUSD).isNaN()
  ) {
    disabled = true;
  } else if (
    orderType === OrderType.TAKE_PROFIT_LIMIT &&
    (BigNumber(takeProfitTriggerPriceInUSD).isNaN() ||
      BigNumber(takeProfitPriceInUSD).isNaN())
  ) {
    disabled = true;
  } else if (
    orderType === OrderType.SCALE &&
    (BigNumber(scaleValues.startInUSD).isNaN() ||
      BigNumber(scaleValues.endInUSD).isNaN() ||
      BigNumber(scaleValues.sizeSkew).isNaN() ||
      BigNumber(scaleValues.totalOrders).isNaN())
  ) {
    disabled = true;
  } else if (
    orderType === OrderType.TWAP &&
    BigNumber(twapValues.hours).isNaN() &&
    BigNumber(twapValues.minutes).isNaN()
  ) {
    disabled = true;
  } else if (
    tradingToken.chain !== TokenChain.HyperPerps &&
    wallet?.isHyperliquidVaultEthereumAddress
  ) {
    disabled = true;
  } else {
    switch (tradingToken.chain) {
      case TokenChain.HyperPerps: {
        let size: BigNumber | null = null;
        if ([OrderType.MARKET, OrderType.LIMIT].includes(orderType)) {
          // For close positions, size is in payAmountInNative (the position size being closed)
          // For open positions, size is in receiveAmountInNative (the position size being opened)
          size = isOpenPosition
            ? BigNumber(receiveAmountInNative)
            : BigNumber(payAmountInNative);
        } else if (orderType === OrderType.TWAP) {
          size = BigNumber(receiveAmountInNative);
        } else if (orderType === OrderType.SCALE) {
          const { orders } = calcPerpsScaleTradeOrders({
            totalOrders: BigNumber(scaleValues.totalOrders),
            sizeSkew: BigNumber(scaleValues.sizeSkew),
            startInUSD: BigNumber(scaleValues.startInUSD),
            endInUSD: BigNumber(scaleValues.endInUSD),
            leverage: BigNumber(leverage),
            payAmountInUSD: BigNumber(payAmountInUSD),
            sizeDecimals: tradingToken.sizeDecimals,
            isPerps: true,
          });
          size = BigNumber(
            Math.min(...orders.map((order) => Number(order.size))),
          );
        }

        if (
          size !== null &&
          !size.isNaN() &&
          BigNumber(tradingToken.currentPriceInUSD)
            .times(size)
            .isLessThan(PERPS_MIN_ORDER_SIZE_IN_USD)
        ) {
          disabled = true;
          buttonText = t('size_too_small');
        }
        break;
      }
      case TokenChain.HyperCore: {
        const orderSizeInUSD = isOpenPosition
          ? BigNumber(receiveAmountInNative).times(
              tradingToken.currentPriceInUSD,
            )
          : BigNumber(payAmountInNative).times(tradingToken.currentPriceInUSD);

        if (
          !orderSizeInUSD.isNaN() &&
          orderSizeInUSD.isLessThan(PERPS_MIN_ORDER_SIZE_IN_USD)
        ) {
          disabled = true;
          buttonText = t('size_too_small');
        }
        break;
      }
    }
  }

  return { disabled, buttonText, buttonVariant };
}
