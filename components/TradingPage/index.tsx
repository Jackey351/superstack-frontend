'use client';

import { TradeType, useTradeType } from './store/tradeType';
import PerpsTradingPage from './Perps';
import SpotTradingPage from './Spot';
import { useEffect, useState } from 'react';
import { TradingPageProvider } from './context';

const TradingPage = () => {
  const { tradeType } = useTradeType();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) return null;

  switch (tradeType) {
    case TradeType.SPOT:
    case TradeType.HYPERCORE:
      return (
        <TradingPageProvider>
          <SpotTradingPage />
        </TradingPageProvider>
      );
    case TradeType.PERPS:
      return (
        <TradingPageProvider>
          <PerpsTradingPage />
        </TradingPageProvider>
      );
  }
};

export default TradingPage;
