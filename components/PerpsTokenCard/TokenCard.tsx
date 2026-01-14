import { WatchListType } from '@/api/watchList';
import PerpsIcon from '@/components/PerpsIcon';
import { useWatchlist } from '@/hooks/use-watchlist';
import PlusIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import { FC, useCallback } from 'react';
import { MarketIcon } from '@/components/MarketIcon/MarketIcon';
import LighterIcon from '@/components/LighterIcon';
import { IS_PROD_ENV } from '@/constants';
import { ChevronDown } from 'lucide-react';

const TokenCard: FC<{
  name?: string;
  chain?: string;
  displaySymbol?: string;
  maxLeverage?: number;
  marketName?: string;
  imageUrl?: string;
  showAddToWatchlist?: boolean;
  showDropdownIcon?: boolean;
}> = ({
  chain,
  name,
  displaySymbol,
  maxLeverage,
  marketName,
  imageUrl,
  showAddToWatchlist = true,
  showDropdownIcon = false,
}) => {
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
      {showAddToWatchlist &&
        (perpsWatchlist.find((perps) => perps.coin === name) ? (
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
        ))}
      <div className="flex items-center gap-3.5">
        <PerpsIcon
          chain={!IS_PROD_ENV ? chain : undefined}
          coin={name}
          imageUrl={imageUrl}
          className="size-8 shrink-0 rounded-full"
        />
        <div className="flex flex-col">
          <div className="group/symbol flex max-w-[240px] items-center gap-2">
            <span className="text-base text-slate-50">{displaySymbol}</span>
            {maxLeverage !== undefined && (
              <span className="text-sm text-[#FFBF00]">{maxLeverage}x</span>
            )}
            {showDropdownIcon && (
              <ChevronDown className="size-4 shrink-0 text-slate-500 transition-colors duration-200 group-hover/symbol:text-slate-50" />
            )}
          </div>
          {marketName && (
            <span className="flex items-center gap-1 text-xs text-slate-50">
              {marketName === 'Lighter' ? (
                <LighterIcon className="size-3" />
              ) : (
                <MarketIcon chain={chain} className="size-3" />
              )}
              <span className="text-slate-500">{marketName}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenCard;
