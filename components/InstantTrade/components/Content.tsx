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
  const { token, baseToken } = useResolveTokens();

  return (
    <>
      <OrderServiceProvider
        active
        payToken={baseToken}
        receiveToken={token}
        tradeAction={openSectionTradeAction}
      >
        <OpenSection
          isInstantTradeMinimized={isInstantTradeMinimized}
          showPresetSelector={false}
        />
      </OrderServiceProvider>
      <OrderServiceProvider
        active
        payToken={token}
        receiveToken={baseToken}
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
