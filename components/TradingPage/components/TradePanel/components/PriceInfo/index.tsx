import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TokenChain, OrderType } from '@/services/OrderService/types';
import React from 'react';
import PerpsTwapInfo from './PerpsTwapInfo';
import PerpScaleInfo from './PerpScaleInfo';
import PerpsPriceInfo from './PerpsPriceInfo';
import HyperCoreInfo from './HyperCoreInfo';
import SolanaInfo from './SolanaInfo';
import PerpsClosePositionInfo from './PerpsClosePositionInfo';

const PriceInfo = () => {
  const { orderType, tradingToken, isOpenPosition } = useOrderService();

  switch (tradingToken.chain) {
    case TokenChain.HyperPerps: {
      if (isOpenPosition) {
        switch (orderType) {
          case OrderType.TWAP:
            return <PerpsTwapInfo />;
          case OrderType.SCALE:
            return <PerpScaleInfo />;
          default:
            return <PerpsPriceInfo />;
        }
      }
      return <PerpsClosePositionInfo />;
    }
    case TokenChain.HyperCore: {
      return <HyperCoreInfo />;
    }
    case TokenChain.Solana: {
      return <SolanaInfo />;
    }
    default: {
      return null;
    }
  }
};

export default PriceInfo;
