import React, { FC } from 'react';
import TradePanelContainer from './TradePanelContainer';
import InstantTrade from '@/components/InstantTrade';

const TradePanel: FC = () => {
  return (
    <>
      <TradePanelContainer />
      <InstantTrade />
    </>
  );
};

export default TradePanel;
