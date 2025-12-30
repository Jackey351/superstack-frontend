import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import {
  BaseToken,
  OrderType,
  TokenChain,
  TokenView,
  TradeAction,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { usePathname } from 'next/navigation';
import {
  createContext,
  Dispatch,
  FC,
  ReactNode,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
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
  currentBaseTokenForOpenPosition: BaseToken;
  setCurrentBaseTokenForOpenPosition: (baseToken: BaseToken) => void;
  currentBaseTokenForClosePosition: BaseToken;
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
  currentBaseTokenForOpenPosition: BaseToken.Placeholder,
  setCurrentBaseTokenForOpenPosition: () => {},
  currentBaseTokenForClosePosition: BaseToken.Placeholder,
  currentPayToken: {} as TokenView,
  setCurrentPayToken: () => {},
  defaultTradeSide: 'buy',
  setDefaultTradeSide: () => {},
});

export const TradingPageProvider: FC<{
  children: ReactNode;
}> = ({ children }) => {
  const { tokenId } = useParsePerpsId();
  const pathname = usePathname();
  const { isLastVisitedMarketPerps } = useOpenOnMarketsPage();
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const [currentBaseTokenForOpenPosition, setCurrentBaseTokenForOpenPosition] =
    useState<BaseToken>(BaseToken.Placeholder);
  const [
    currentBaseTokenForClosePosition,
    setCurrentBaseTokenForClosePosition,
  ] = useState<BaseToken>(BaseToken.Placeholder);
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

  const handleSetCurrentBaseTokenForOpenPosition = useCallback(
    (baseToken: BaseToken) => {
      setCurrentBaseTokenForOpenPosition(baseToken);
    },
    [],
  );

  useEffect(() => {
    if (
      !tokenId ||
      currentBaseTokenForOpenPosition !== BaseToken.Placeholder ||
      currentBaseTokenForClosePosition !== BaseToken.Placeholder
    )
      return;
    if (pathname.includes('/perps/') || isLastVisitedMarketPerps) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: tokenId,
        chain: TokenChain.HyperPerps,
        perpsPositions: [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData: hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (tokenInfo) {
        if (
          tokenInfo.availableBasePayTokens.includes(BaseToken.HyperSpotUSDE)
        ) {
          setCurrentBaseTokenForOpenPosition(BaseToken.HyperSpotUSDE);
          setCurrentBaseTokenForClosePosition(BaseToken.HyperSpotUSDE);
        } else if (
          tokenInfo.availableBasePayTokens.includes(BaseToken.HyperSpotUSDH)
        ) {
          setCurrentBaseTokenForOpenPosition(BaseToken.HyperSpotUSDH);
          setCurrentBaseTokenForClosePosition(BaseToken.HyperSpotUSDH);
        } else {
          setCurrentBaseTokenForOpenPosition(BaseToken.HyperPerpsUSDC);
          setCurrentBaseTokenForClosePosition(BaseToken.HyperPerpsUSDC);
        }
      }
    } else {
      setCurrentBaseTokenForOpenPosition(BaseToken.HyperSpotUSDC);
      setCurrentBaseTokenForClosePosition(BaseToken.HyperSpotUSDC);
    }
  }, [
    currentBaseTokenForClosePosition,
    currentBaseTokenForOpenPosition,
    hyperCoreMarketData,
    isLastVisitedMarketPerps,
    pathname,
    perpsMarketData,
    tokenId,
  ]);

  return (
    <TradingPageContext.Provider
      value={{
        tab,
        setTab,
        orderType,
        setOrderType,
        currentBaseTokenForOpenPosition,
        currentBaseTokenForClosePosition,
        setCurrentBaseTokenForOpenPosition:
          handleSetCurrentBaseTokenForOpenPosition,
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
