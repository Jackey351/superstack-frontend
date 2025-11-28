import { BaseToken } from '@/services/OrderService/types';
import React, { FC } from 'react';
import SolIcon from '../SolIcon';
import HyperliquidUSDCIcon from '../HyperliquidUSDCIcon';
import HypeIcon from '../HypeIcon';

const BaseTokenAvatar: FC<{
  symbol: BaseToken;
  className?: string;
}> = ({ symbol, className }) => {
  switch (symbol) {
    case BaseToken.SOL:
      return <SolIcon className={className} />;
    case BaseToken.HyperliquidUSDC:
      return <HyperliquidUSDCIcon className={className} />;
    case BaseToken.HYPE:
      return <HypeIcon className={className} />;
  }
};

export default BaseTokenAvatar;
