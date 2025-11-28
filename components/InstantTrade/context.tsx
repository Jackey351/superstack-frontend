import { createContext, FC, useContext, useState } from 'react';
import { useKeyboardListener } from './hooks/useKeyboardListener';
import {
  TradeAction,
  TradeSide,
  TradeIntent,
} from '@/services/OrderService/types';

export interface IInstantTradeContext {
  showShortCuts: boolean;
  setShowShortCuts: (showShortCuts: boolean) => void;
  openSectionTradeAction: TradeAction;
  setOpenSectionTradeAction: (tradeAction: TradeAction) => void;
  closeSectionTradeAction: TradeAction;
  setCloseSectionTradeAction: (tradeAction: TradeAction) => void;
}
export const InstantTradeContext = createContext<IInstantTradeContext>({
  showShortCuts: false,
  setShowShortCuts: () => {},
  openSectionTradeAction: {
    side: TradeSide.Long,
    intent: TradeIntent.Open,
  },
  setOpenSectionTradeAction: () => {},
  closeSectionTradeAction: {
    side: TradeSide.Long,
    intent: TradeIntent.Close,
  },
  setCloseSectionTradeAction: () => {},
});

export const InstantTradeProvider: FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [showShortCuts, setShowShortCuts] = useState(false);
  const [openSectionTradeAction, setOpenSectionTradeAction] =
    useState<TradeAction>({
      side: TradeSide.Long,
      intent: TradeIntent.Open,
    });
  const [closeSectionTradeAction, setCloseSectionTradeAction] =
    useState<TradeAction>({
      side: TradeSide.Long,
      intent: TradeIntent.Close,
    });

  useKeyboardListener({
    setShowShortCuts,
  });

  return (
    <InstantTradeContext.Provider
      value={{
        showShortCuts,
        setShowShortCuts,
        openSectionTradeAction,
        setOpenSectionTradeAction,
        closeSectionTradeAction,
        setCloseSectionTradeAction,
      }}
    >
      {children}
    </InstantTradeContext.Provider>
  );
};

export const useInstantTrade = () => {
  return useContext(InstantTradeContext);
};
