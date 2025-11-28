'use client';

import { Form } from '@/components/ui/form';
import { useIsMobile } from '@/hooks/use-mobile';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import {
  LeverageType,
  OrderType,
  TokenChain,
  TradeIntent,
} from '@/services/OrderService/types';
import { FC, useEffect, useState } from 'react';
import OrderTip from './components/OrderTip';
import MarginModeSelect from './components/MarginModeSelect';
import OrderTypeTab from './components/OrderTypeTab';
// import PositionInfo from './components/PositionInfo';
// import PresetButtons from './components/PresetButtons';
import OrderButton from './components/OrderButton';
import OrderForm from './OrderForm';
import LeverageSelect from './components/LeverageSelect';
import PriceInfo from './components/PriceInfo';
// import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import TradeSideTab from './components/TradeSideTab';
import { useSetLimitPrice } from './hooks/useSetLimitPrice';
import { defaultBaseToken, useTradingPageContext } from '../../context';

const TradePanelContent: FC<{
  className?: string;
}> = ({ className }) => {
  const isMobile = useIsMobile();
  const {
    form,
    calculator,
    tradeAction,
    setOrderType,
    tradingToken,
    isOpenPosition,
    payToken,
    active,
  } = useOrderService();
  const {
    setCurrentPayToken,
    setCurrentBaseToken,
    orderType,
    setOrderType: setOrderTypeContext,
  } = useTradingPageContext();
  const [loading, setLoading] = useState(false);
  // const { wallet } = useActiveWallet();
  // const isWalletConnected = !!wallet?.solanaAddress;

  useEffect(() => {
    if (tradingToken.chain === TokenChain.HyperPerps && !isOpenPosition) {
      form.setValue('hyperliquid.reduceOnly', true);
    }
  }, [tradeAction, form, tradingToken.chain, isOpenPosition]);
  useEffect(() => {
    if (active) {
      setCurrentPayToken(payToken);
    }
  }, [payToken, setCurrentPayToken, active]);
  useEffect(() => {
    setOrderType(orderType);
  }, [orderType, setOrderType]);
  useEffect(() => {
    if (
      ![OrderType.MARKET, OrderType.LIMIT].includes(orderType) &&
      tradeAction.intent === TradeIntent.Close &&
      active
    ) {
      setOrderTypeContext(OrderType.MARKET);
    }
  }, [tradeAction.intent, setOrderTypeContext, orderType, active]);
  useEffect(() => {
    if (
      tradeAction.intent === TradeIntent.Close &&
      active &&
      tradingToken.isTruelyResolved
    ) {
      setCurrentBaseToken(
        tradingToken.chain,
        defaultBaseToken[tradingToken.chain],
      );
    }
  }, [
    setCurrentBaseToken,
    tradingToken.chain,
    tradeAction.intent,
    active,
    tradingToken.isTruelyResolved,
  ]);

  useSetLimitPrice(tradeAction, orderType, setOrderTypeContext, calculator);

  return (
    <div
      className={cn(
        'flex h-auto flex-col',
        isMobile
          ? 'bg-white-100-gradient border-white-200 rounded-lg border'
          : '',
        className,
      )}
    >
      <TradeSideTab />
      {/* {!isMobile &&
        [OrderMethod.Jupiter, OrderMethod.HyperCore].includes(
          token.orderMethod,
        ) && isWalletConnected && <PositionInfo />} */}
      {tradingToken.maxLeverage > 0 && (
        <div className="border-white-200 flex items-center justify-between gap-3 border-b p-2">
          <LeverageSelect />
          <MarginModeSelect
            onlyIsolated={
              !tradingToken.availableLeverageTypes.includes(LeverageType.CROSS)
            }
          />
        </div>
      )}
      <OrderTypeTab />

      <Form {...form}>
        <form className={isMobile ? 'flex flex-1 flex-col' : ''}>
          <OrderForm form={form} />
        </form>
      </Form>

      <OrderTip isOrderButtonLoading={loading} />
      <PriceInfo />
      <OrderButton className="mt-1" setLoading={setLoading} />
      {/* {isWalletConnected && <PresetButtons />} */}
    </div>
  );
};

export default TradePanelContent;
