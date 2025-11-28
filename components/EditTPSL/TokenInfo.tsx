import React, { FC } from 'react';
import PerpsIcon from '../PerpsIcon';
import { cn } from '@/lib/utils';
import numbro from 'numbro';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const TokenInfo: FC<{
  marginInUSD?: string;
  entryPriceInUSD?: string;
}> = ({ marginInUSD, entryPriceInUSD }) => {
  const { tradingToken, isOpenPosition } = useOrderService();

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500">Coin</span>
        <div className="flex items-center gap-2">
          <PerpsIcon
            coin={tradingToken.symbol}
            className="size-4 flex-[0_0_16px]"
          />
          <span>{tradingToken.symbol}</span>
          <span
            className={cn(isOpenPosition ? 'text-green-500' : 'text-red-500')}
          >
            {tradingToken.maxLeverage}x
          </span>
        </div>
      </div>
      {tradingToken.balanceInUSD && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Position</span>
          <div>
            $
            {numbro(tradingToken.balanceInUSD).format({
              thousandSeparated: true,
            })}
          </div>
        </div>
      )}
      {marginInUSD && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Margin</span>
          <div>
            $
            {numbro(marginInUSD).format({
              thousandSeparated: true,
            })}
          </div>
        </div>
      )}
      {entryPriceInUSD && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Entry Price</span>
          <div>
            $
            {numbro(entryPriceInUSD).format({
              thousandSeparated: true,
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default TokenInfo;
