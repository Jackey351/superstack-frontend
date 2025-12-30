import OrderServiceProvider from '@/services/OrderService/OrderServiceProvider';
import React, { FC, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { TradeIntent, TradeSide } from '@/services/OrderService/types';
import { useTradingPageContext } from '../../context';
import { useResolveTokens } from './useResolveTokens';
import TradePanelContent from './TradePanelContent';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';

const TradePanelContainer: FC = () => {
  const { token, baseTokenForOpenPosition, baseTokenForClosePosition } =
    useResolveTokens();
  const { tradeAction } = useTradingPageContext();
  const isOpenPosition = tradeAction.intent === TradeIntent.Open;
  const pathname = usePathname();
  const { isLastVisitedMarketPerps } = useOpenOnMarketsPage();

  let openPositionNode: ReactNode = null;
  let closePositionNode: ReactNode = null;
  if (pathname.includes('/perps/') || isLastVisitedMarketPerps) {
    openPositionNode = (
      <OrderServiceProvider
        source="Perps Trade Panel Open Position"
        active={isOpenPosition}
        payToken={baseTokenForOpenPosition}
        receiveToken={token}
        tradeAction={{
          side: tradeAction.side,
          intent: TradeIntent.Open,
        }}
      >
        <TradePanelContent className={!isOpenPosition ? 'hidden' : ''} />
      </OrderServiceProvider>
    );
    closePositionNode = (
      <OrderServiceProvider
        source="Perps Trade Panel Close Position"
        active={!isOpenPosition}
        payToken={token}
        receiveToken={baseTokenForClosePosition}
        tradeAction={{
          side: tradeAction.side,
          intent: TradeIntent.Close,
        }}
      >
        <TradePanelContent className={isOpenPosition ? 'hidden' : ''} />
      </OrderServiceProvider>
    );
  } else {
    openPositionNode = (
      <OrderServiceProvider
        source="Spot Trade Panel Open Position"
        active={isOpenPosition}
        payToken={baseTokenForOpenPosition}
        receiveToken={token}
        tradeAction={{
          side: TradeSide.Long,
          intent: TradeIntent.Open,
        }}
      >
        <TradePanelContent className={!isOpenPosition ? 'hidden' : ''} />
      </OrderServiceProvider>
    );
    closePositionNode = (
      <OrderServiceProvider
        source="Spot Trade Panel Close Position"
        active={!isOpenPosition}
        payToken={token}
        receiveToken={baseTokenForClosePosition}
        tradeAction={{
          side: TradeSide.Long,
          intent: TradeIntent.Close,
        }}
      >
        <TradePanelContent className={isOpenPosition ? 'hidden' : ''} />
      </OrderServiceProvider>
    );
  }

  return (
    <>
      {openPositionNode}
      {closePositionNode}
    </>
  );
};

export default TradePanelContainer;
