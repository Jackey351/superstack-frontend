import React, {
  FC,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { OrderServiceContext } from './context';
import { useToken } from './hooks/useToken';
import { useFormAndCalculator } from './hooks/useFormAndCalculator';
import { usePlaceMarketOrder } from './hooks/order/usePlaceMarketOrder';
import { useCancelOrder } from './hooks/order/useCancelOrder';
import { useClosePosition } from './hooks/order/useClosePosition';
import { usePlaceLimitOrder } from './hooks/order/usePlaceLimitOrder';
import { TradeSide, TradeIntent, OrderType, TradeAction } from './types';
import { useFormHandlers } from './hooks/useFormHandlers';
import { usePlaceTPSLOrder } from './hooks/order/usePlaceTPSLOrder';
import { useMonitorPerpsLevarageChange } from './hooks/setup/useMonitorPerpsLevarageChange';
import { usePlaceScaleOrder } from './hooks/order/usePlaceScaleOrder';
import { usePlaceTwapOrder } from './hooks/order/usePlaceTwapOrder';
import { useCancelTwapOrder } from './hooks/order/useCancelTwapOrder';
import { usePlacePositionTPSLOrder } from './hooks/order/usePlacePositionTPSLOrder';
import { useMonitorBalanceChange } from './hooks/setup/useMonitorBalanceChange';
import { TokenParams } from './hooks/useToken/types';
import { useActiveWallet } from '@/context/wallet';
import { AccountMode } from 'superstack-wallet-sdk';
// import { useMonitorJupiterOrderTypeChange } from './hooks/setup/useMonitorJupiterOrderTypeChange';

const OrderServiceProvider: FC<{
  active: boolean;
  source: string;
  children: React.ReactNode;
  payToken: TokenParams;
  receiveToken: TokenParams;
  defaultOrderType?: OrderType;
  tradeAction: TradeAction;
  tpsl?: {
    entryPriceInUSD?: string;
    positionAmountInUSD?: string;
  };
}> = ({
  active,
  source,
  children,
  payToken: payTokenParams,
  receiveToken: receiveTokenParams,
  defaultOrderType = OrderType.MARKET,
  tradeAction,
  tpsl,
}) => {
  const { wallet } = useActiveWallet();
  const [isAutoBorrow, setIsAutoBorrow] = useState(false);
  const [isAutoRepay, setIsAutoRepay] = useState(false);
  const [orderType, setOrderType] = useState(defaultOrderType);
  const { payToken, receiveToken, baseTokenList } = useToken({
    payToken: payTokenParams,
    receiveToken: receiveTokenParams,
    tradeSide: tradeAction.side,
  });
  const isOpenPosition = tradeAction.intent === TradeIntent.Open;
  const tradingToken = useMemo(
    () => (isOpenPosition ? receiveToken : payToken),
    [isOpenPosition, payToken, receiveToken],
  );
  const { form, calculator } = useFormAndCalculator({
    source,
    tradeAction,
    payToken,
    receiveToken,
    orderType,
    tpsl,
  });
  const calculatorRef = useRef(calculator);
  // const bridgeExchangeInfo = useBridgeExchangeInfo(
  //   currentPayToken,
  //   currentBaseToken,
  //   expectedBaseToken,
  //   form,
  // );
  const placeMarketOrder = usePlaceMarketOrder({
    payToken,
    receiveToken,
    tradingToken,
    tradeAction,
    orderType,
    form,
  });

  const placeLimitOrder = usePlaceLimitOrder({
    payToken,
    receiveToken,
    tradingToken,
    tradeAction,
    orderType,
    form,
  });

  const placeTPSLOrder = usePlaceTPSLOrder({
    token: tradingToken,
    tradeAction,
    orderType,
    form,
  });

  const placeScaleOrder = usePlaceScaleOrder({
    payToken,
    receiveToken,
    tradeAction,
    form,
  });

  const placeTwapOrder = usePlaceTwapOrder({
    payToken,
    receiveToken,
    tradeAction,
    form,
  });

  const placePositionTPSLOrder = usePlacePositionTPSLOrder({
    receiveToken,
    tradeAction,
    form,
  });

  const cancelOrder = useCancelOrder();
  const cancelTwapOrder = useCancelTwapOrder();

  const closePosition = useClosePosition();

  const formHandlers = useFormHandlers({
    calculator,
    payToken,
    receiveToken,
    tradeAction,
    closePosition,
  });

  useMonitorPerpsLevarageChange(
    payToken,
    receiveToken,
    tradeAction,
    calculator,
    form,
  );
  useMonitorBalanceChange({ calculator, payToken, form, tradeAction });
  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);
  useEffect(() => {
    if (wallet?.accountMode !== AccountMode.Unified) {
      setIsAutoBorrow(false);
      setIsAutoRepay(false);
    }
  }, [wallet?.accountMode]);

  const values = useMemo(() => {
    return {
      active,
      orderType,
      setOrderType,
      tradeAction,
      payToken,
      receiveToken,
      baseTokenList,
      tradingToken,
      isOpenPosition,
      isLongOrder: tradeAction.side === TradeSide.Long,
      bridgeExchangeInfo: null,
      form,
      calculator,
      placeMarketOrder,
      placeLimitOrder,
      placeTPSLOrder,
      placeScaleOrder,
      placeTwapOrder,
      placePositionTPSLOrder,
      cancelOrder,
      cancelTwapOrder,
      closePosition,
      formHandlers,
      isAutoBorrow,
      setIsAutoBorrow,
      isAutoRepay,
      setIsAutoRepay,
    };
  }, [
    active,
    calculator,
    cancelOrder,
    cancelTwapOrder,
    closePosition,
    form,
    formHandlers,
    isOpenPosition,
    orderType,
    payToken,
    baseTokenList,
    placeLimitOrder,
    placeMarketOrder,
    placePositionTPSLOrder,
    placeScaleOrder,
    placeTPSLOrder,
    placeTwapOrder,
    receiveToken,
    tradeAction,
    tradingToken,
    isAutoBorrow,
    setIsAutoBorrow,
    isAutoRepay,
    setIsAutoRepay,
  ]);

  return (
    <OrderServiceContext.Provider value={values}>
      {children}
    </OrderServiceContext.Provider>
  );
};

export default OrderServiceProvider;

export const useOrderService = () => {
  return useContext(OrderServiceContext);
};
