'use client';

import React, { FC } from 'react';
import OpenSection from './OpenSection';
import CloseSection from './CloseSection';
import OrderServiceProvider from '@/services/OrderService/OrderServiceProvider';
import { useResolveTokens } from '@/components/TradingPage/components/TradePanel/useResolveTokens';
import { useInstantTrade } from '../context';

const InstantTradeContent: FC<{
  isInstantTradeMinimized: boolean;
}> = ({ isInstantTradeMinimized }) => {
  const { openSectionTradeAction, closeSectionTradeAction } = useInstantTrade();
  const { token, baseTokenForOpenPosition, baseTokenForClosePosition } =
    useResolveTokens();

  return (
    <>
      <OrderServiceProvider
        source="Instant Trade Open Section"
        active
        payToken={baseTokenForOpenPosition}
        receiveToken={token}
        tradeAction={openSectionTradeAction}
      >
        <OpenSection
          isInstantTradeMinimized={isInstantTradeMinimized}
          showPresetSelector={false}
        />
      </OrderServiceProvider>
      <OrderServiceProvider
        source="Instant Trade Close Section"
        active
        payToken={token}
        receiveToken={baseTokenForClosePosition}
        tradeAction={closeSectionTradeAction}
      >
        <CloseSection
          isInstantTradeMinimized={isInstantTradeMinimized}
          showPresetSelector={false}
        />
      </OrderServiceProvider>
    </>
  );
};

export default InstantTradeContent;
