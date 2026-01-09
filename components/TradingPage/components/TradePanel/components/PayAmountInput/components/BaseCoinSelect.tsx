import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import React, { FC } from 'react';
import { BaseToken } from '@/services/OrderService/types';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import SolIcon from '@/components/SolIcon';
import HypeIcon from '@/components/HypeIcon';
import HyperliquidUSDCIcon from '@/components/HyperliquidUSDCIcon';
import USDCIcon from '@/components/USDCIcon';
import { useTradingPageContext } from '@/components/TradingPage/context';

const tokenMap = {
  [BaseToken.SOL]: {
    icon: <SolIcon className="size-4" />,
    symbol: 'SOL',
  },
  [BaseToken.HYPE]: {
    icon: <HypeIcon className="size-4" />,
    symbol: 'HYPE',
  },
  [BaseToken.HyperPerpsUSDC]: {
    icon: <HyperliquidUSDCIcon className="size-4" />,
    symbol: 'USDC',
  },
  [BaseToken.HyperSpotUSDC]: {
    icon: <USDCIcon className="size-4" />,
    symbol: 'USDC',
  },
  [BaseToken.HyperSpotUSDE]: {
    icon: <HyperliquidUSDCIcon className="size-4" />,
    symbol: 'USDE',
  },
  [BaseToken.HyperSpotUSDH]: {
    icon: <HyperliquidUSDCIcon className="size-4" />,
    symbol: 'USDH',
  },
  [BaseToken.LighterPerpsUSDC]: {
    icon: <USDCIcon className="size-4" />,
    symbol: 'USDC',
  },
  [BaseToken.SolanaUSDC]: {
    icon: <USDCIcon className="size-4" />,
    symbol: 'USDC',
  },
  [BaseToken.Placeholder]: {
    icon: <></>,
    symbol: '',
  },
};

const BaseCoinSelect: FC<{
  supportedPayTokens: BaseToken[];
}> = ({ supportedPayTokens }) => {
  const { payToken } = useOrderService();
  const { setCurrentBaseTokenForOpenPosition } = useTradingPageContext();

  const trigger = (
    <div className="flex items-center gap-1">
      {/* {tokenAvatarMap[currentBaseToken.symbol]} */}
      <span className="bg-transparent text-lg">
        {tokenMap[payToken.id as BaseToken]?.symbol}
      </span>
    </div>
  );

  if (supportedPayTokens.length > 0) {
    return trigger;
  }

  return (
    <Select
      onValueChange={(v) => setCurrentBaseTokenForOpenPosition(v as BaseToken)}
      value={payToken.id}
    >
      <SelectTrigger className="border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
        {trigger}
      </SelectTrigger>
      <SelectContent>
        {supportedPayTokens.map((token) => (
          <SelectItem key={token} value={token}>
            <div className="flex items-center gap-1">
              {/* {tokenAvatarMap[token]} */}
              <span className="bg-transparent text-sm">
                {tokenMap[token]?.symbol}
              </span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default BaseCoinSelect;
