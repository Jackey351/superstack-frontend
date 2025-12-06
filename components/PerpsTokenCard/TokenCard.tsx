import { WatchListType } from '@/api/watchList';
import PerpsIcon from '@/components/PerpsIcon';
import { useWatchlist } from '@/hooks/use-watchlist';
import PlusIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import { FC, useCallback } from 'react';
import HyperliquidIcon from '../HyperliquidIcon';

const TokenCard: FC<{
  name?: string;
  displaySymbol?: string;
  maxLeverage?: number;
  showMarketName?: boolean;
}> = ({ name, displaySymbol, maxLeverage, showMarketName }) => {
  const { updateWatchlist, perpsWatchlist } = useWatchlist();

  const handleUpdateWatchlist = useCallback(
    (coin: string) => (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      updateWatchlist({
        is_add: !perpsWatchlist.find((perps) => perps.coin === coin),
        watch_type: WatchListType.HyperliquidPerps,
        watch_id: coin,
        name: coin,
        displaySymbol: displaySymbol,
      });
    },
    [updateWatchlist, perpsWatchlist, displaySymbol],
  );

  if (!name) return null;

  return (
    <div className="flex items-center">
      {perpsWatchlist.find((perps) => perps.coin === name) ? (
        <div
          className="group cursor-pointer rounded-md py-3 pr-3 transition-colors duration-200"
          onClick={handleUpdateWatchlist(name)}
        >
          <CheckIcon className="text-brand-primary size-3 shrink-0 transition-colors duration-200" />
        </div>
      ) : (
        <div
          className="group cursor-pointer rounded-md py-3 pr-3 transition-colors duration-200"
          onClick={handleUpdateWatchlist(name)}
        >
          <PlusIcon className="size-3 shrink-0 text-slate-500/50 transition-colors duration-200 group-hover:text-slate-300" />
        </div>
      )}
      <div className="flex items-center gap-3.5">
        <PerpsIcon coin={name} className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-col">
          <div className="flex max-w-[240px] items-center gap-2">
            <span className="text-base text-slate-50">
              {displaySymbol}
            </span>
            {maxLeverage !== undefined && (
              <span className="text-sm text-[#FFBF00]">{maxLeverage}x</span>
            )}
          </div>
          {showMarketName && (
            <span className="flex items-center gap-1 text-xs text-slate-50">
              <HyperliquidIcon className="size-3" />
              <span className="text-slate-500">Hyperliquid</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenCard;
