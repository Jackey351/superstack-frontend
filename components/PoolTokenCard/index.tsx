import { useWatchlist } from '@/hooks/use-watchlist';
import React, { FC, useCallback } from 'react';
import PlusIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import TokenAvatar from '@/components/TokenAvatar';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import { WatchListType } from '@/api/watchList';

const PoolTokenCard: FC<{
  imageUrl: string;
  name: string;
  symbol: string;
  poolAddress: string;
  tokenMint: string;
  chain: string;
  baseSymbol?: string;
  hideSubAvatar?: boolean;
  showAddToWatchlist?: boolean;
}> = ({
  imageUrl,
  name,
  symbol,
  poolAddress,
  tokenMint,
  chain,
  baseSymbol,
  hideSubAvatar,
  showAddToWatchlist = true,
}) => {
  const { updateWatchlist, tokenWatchlist, poolWatchlist } = useWatchlist();
  const isWatching = poolAddress
    ? poolWatchlist.find((pool) => pool.address === poolAddress)
    : tokenWatchlist.find((token) => token.address === tokenMint);

  const handleUpdateWatchlist = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      updateWatchlist({
        is_add: !isWatching,
        watch_type: WatchListType.SolanaPool,
        watch_id: poolAddress,
        name: baseSymbol ? `${symbol} / ${baseSymbol}` : symbol,
      });
    },
    [updateWatchlist, isWatching, poolAddress, symbol, baseSymbol],
  );
  return (
    <div className="flex items-center gap-2 text-sm">
      {showAddToWatchlist &&
        (poolWatchlist.find((p) => p.address === poolAddress) ? (
          <div
            className="group cursor-pointer rounded-md py-3 pr-1 transition-colors duration-200"
            onClick={handleUpdateWatchlist}
          >
            <CheckIcon className="text-brand-primary size-3 shrink-0 transition-colors duration-200" />
          </div>
        ) : (
          <div
            className="group cursor-pointer rounded-md py-3 pr-1 transition-colors duration-200"
            onClick={handleUpdateWatchlist}
          >
            <PlusIcon className="size-3 shrink-0 text-slate-500/50 transition-colors duration-200 group-hover:text-slate-300" />
          </div>
        ))}
      <div className="relative h-8 w-8">
        <TokenAvatar
          tokenMint={tokenMint}
          src={imageUrl}
          alt={name}
          className="rounded-full"
          chain={chain}
          hideSubAvatar={hideSubAvatar}
        />
      </div>
      <div className="flex flex-col gap-0.5 pl-1">
        <div className="flex items-center gap-1">
          <span className="text-[15px] text-slate-50">{symbol}</span>
          {baseSymbol && (
            <span className="text-[15px] text-slate-500">/ {baseSymbol}</span>
          )}
        </div>
        <span className="flex items-center gap-1 text-xs text-slate-50">
          <HyperliquidIcon className="size-3" />
          <span className="text-slate-500">Hyperliquid</span>
        </span>
      </div>
    </div>
  );
};

export default PoolTokenCard;
