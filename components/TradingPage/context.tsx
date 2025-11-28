import {
  BaseToken,
  OrderType,
  TokenChain,
  TokenView,
  TradeAction,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import {
  createContext,
  Dispatch,
  FC,
  ReactNode,
  SetStateAction,
  useCallback,
  useContext,
  useState,
} from 'react';

export enum TradingPageTab {
  INFO = 'Info',
  CHART = 'Chart',
  ORDER_BOOK = 'Orders',
  STATISTICS = 'Stats',
  TABLE = 'Table',
  BUY = 'Buy',
}

export const defaultBaseToken: {
  [TokenChain.HyperPerps]: BaseToken;
  [TokenChain.HyperCore]: BaseToken;
  [TokenChain.HyperEVM]: BaseToken;
  [TokenChain.Solana]: BaseToken;
  [TokenChain.LighterPerps]: BaseToken;
} = {
  [TokenChain.HyperPerps]: BaseToken.HyperPerpsUSDC,
  [TokenChain.HyperCore]: BaseToken.HyperSpotUSDC,
  [TokenChain.HyperEVM]: BaseToken.HYPE,
  [TokenChain.Solana]: BaseToken.SOL,
  [TokenChain.LighterPerps]: BaseToken.LighterPerpsUSDC,
};
export const TradingPageContext = createContext<{
  tab: TradingPageTab;
  setTab: (tab: TradingPageTab) => void;
  orderType: OrderType;
  setOrderType: (orderType: OrderType) => void;
  currentBaseToken: {
    [TokenChain.HyperPerps]: BaseToken;
    [TokenChain.HyperCore]: BaseToken;
    [TokenChain.HyperEVM]: BaseToken;
    [TokenChain.Solana]: BaseToken;
    [TokenChain.LighterPerps]: BaseToken;
  };
  setCurrentBaseToken: (chain: TokenChain, baseToken: BaseToken) => void;
  currentPayToken: TokenView;
  setCurrentPayToken: (payToken: TokenView) => void;
  defaultTradeSide: 'buy' | 'sell';
  setDefaultTradeSide: (side: 'buy' | 'sell') => void;
  tradeAction: TradeAction;
  setTradeAction: Dispatch<SetStateAction<TradeAction>>;
}>({
  orderType: OrderType.MARKET,
  setOrderType: () => {},
  tradeAction: {
    side: TradeSide.Long,
    intent: TradeIntent.Open,
  },
  setTradeAction: () => {},
  tab: TradingPageTab.INFO,
  setTab: () => {},
  currentBaseToken: defaultBaseToken,
  setCurrentBaseToken: () => {},
  currentPayToken: {} as TokenView,
  setCurrentPayToken: () => {},
  defaultTradeSide: 'buy',
  setDefaultTradeSide: () => {},
});

export const TradingPageProvider: FC<{
  children: ReactNode;
}> = ({ children }) => {
  const [currentBaseToken, setCurrentBaseToken] = useState<{
    [TokenChain.HyperPerps]: BaseToken;
    [TokenChain.HyperCore]: BaseToken;
    [TokenChain.HyperEVM]: BaseToken;
    [TokenChain.Solana]: BaseToken;
    [TokenChain.LighterPerps]: BaseToken;
  }>({
    [TokenChain.HyperPerps]: BaseToken.HyperPerpsUSDC,
    [TokenChain.HyperCore]: BaseToken.HyperSpotUSDC,
    [TokenChain.HyperEVM]: BaseToken.HYPE,
    [TokenChain.Solana]: BaseToken.SOL,
    [TokenChain.LighterPerps]: BaseToken.LighterPerpsUSDC,
  });
  const [currentPayToken, setCurrentPayToken] = useState<TokenView>(
    {} as TokenView,
  );
  const [tab, setTab] = useState<TradingPageTab>(TradingPageTab.CHART);
  const [defaultTradeSide, setDefaultTradeSide] = useState<'buy' | 'sell'>(
    'buy',
  );
  const [tradeAction, setTradeAction] = useState<TradeAction>({
    side: TradeSide.Long,
    intent: TradeIntent.Open,
  });
  const [orderType, setOrderType] = useState<OrderType>(OrderType.MARKET);

  const handleSetCurrentBaseToken = useCallback(
    (chain: TokenChain, baseToken: BaseToken) => {
      setCurrentBaseToken((prev) => ({ ...prev, [chain]: baseToken }));
    },
    [],
  );

  return (
    <TradingPageContext.Provider
      value={{
        tab,
        setTab,
        orderType,
        setOrderType,
        currentBaseToken,
        setCurrentBaseToken: handleSetCurrentBaseToken,
        defaultTradeSide,
        setDefaultTradeSide,
        tradeAction,
        setTradeAction,
        currentPayToken,
        setCurrentPayToken,
      }}
    >
      {children}
    </TradingPageContext.Provider>
  );
};

export const useTradingPageContext = () => {
  return useContext(TradingPageContext);
};
