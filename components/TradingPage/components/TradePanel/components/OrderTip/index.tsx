import React, { FC } from 'react';
import SolToHyperliquidExchangeMessage from '@/components/SolToHyperliquidExchangeMessage';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import { IS_PROD_ENV } from '@/constants';
import {
  OrderType,
  TokenChain,
  TradeIntent,
} from '@/services/OrderService/types';
import { Info } from 'lucide-react';

const OrderTip: FC<{
  isOrderButtonLoading: boolean;
}> = ({ isOrderButtonLoading }) => {
  const t = useTranslations();
  const { bridgeExchangeInfo, receiveToken, orderType, payToken, tradeAction } =
    useOrderService();

  if (IS_PROD_ENV) {
    return null;
  }
  switch (receiveToken.chain) {
    case TokenChain.Solana: {
      if (
        !bridgeExchangeInfo?.solAmountToExchangedInNative ||
        !bridgeExchangeInfo?.targetAmountToReceiveInNative ||
        isOrderButtonLoading ||
        ![OrderType.MARKET, OrderType.LIMIT].includes(orderType)
      ) {
        return null;
      }
      return (
        <SolToHyperliquidExchangeMessage
          className="mx-3 mt-2 mb-2"
          solAmountInNative={bridgeExchangeInfo.solAmountToExchangedInNative.toString()}
          targetAmountInNative={bridgeExchangeInfo.targetAmountToReceiveInNative.toString()}
          targetTokenSymbol={bridgeExchangeInfo.targetTokenSymbol}
        />
      );
    }
    case TokenChain.HyperCore: {
      if (
        payToken.chain === TokenChain.HyperPerps &&
        [
          OrderType.MARKET,
          OrderType.LIMIT,
          OrderType.TWAP,
          OrderType.SCALE,
        ].includes(orderType) &&
        tradeAction.intent === TradeIntent.Open
      ) {
        return (
          <div className="mx-3 mb-3.5 flex items-center gap-2 text-xs text-slate-500">
            <Info className="size-3.5 flex-shrink-0 flex-grow-0" />
            <span>{t('order_tip_auto_convert_perps_to_core')}</span>
          </div>
        );
      }
      return null;
    }
    case TokenChain.HyperPerps: {
      if (
        payToken.chain === TokenChain.HyperCore &&
        [
          OrderType.MARKET,
          OrderType.LIMIT,
          OrderType.TWAP,
          OrderType.SCALE,
        ].includes(orderType) &&
        tradeAction.intent === TradeIntent.Open
      ) {
        return (
          <div className="mx-3 mb-3.5 flex items-center gap-2 text-xs text-slate-500">
            <Info className="size-3.5 flex-shrink-0 flex-grow-0" />
            <span>{t('order_tip_auto_convert_core_to_perps')}</span>
          </div>
        );
      }
      return null;
    }
    default: {
      return null;
    }
  }
};

export default OrderTip;
