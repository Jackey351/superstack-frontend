import React, { FC, useCallback } from 'react';
import PlusIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import Social from '@/app/trenchmode/TokenCard/Social';
import TokenAvatar from '@/components/TokenAvatar';
import { cn, getDisplaySymbolAndName } from '@/lib/utils';
import CopyIcon from '../CopyIcon';
import { WatchListType } from '@/api/watchList';
import { useWatchlist } from '@/hooks/use-watchlist';
// import Tooltip from '../Tooltip';
import { IS_SIT_ENV } from '@/constants';
import { ChevronDown } from 'lucide-react';

const SpotTokenCard: FC<{
  imageUrl: string;
  name: string;
  symbol: string;
  dex: string;
  website?: string | null;
  telegram?: string | null;
  twitter?: string | null;
  tokenMint: string;
  poolAddress?: string;
  chain: string;
  infoLayout?: 'horizontal' | 'vertical' | 'verticalTokenPage';
  className?: string;
  showCopyIcon?: boolean;
  showStarIcon?: boolean;
  showSocial?: boolean;
  showDropdownIcon?: boolean;
  hideSubAvatar?: boolean;
  onClick?: () => void;
}> = ({
  imageUrl,
  name,
  symbol,
  website,
  telegram,
  twitter,
  tokenMint,
  chain,
  poolAddress,
  infoLayout = 'vertical',
  className,
  showCopyIcon = true,
  showStarIcon = true,
  showSocial = true,
  showDropdownIcon = false,
  hideSubAvatar = !IS_SIT_ENV,
  onClick,
}) => {
  const { updateWatchlist, tokenWatchlist, poolWatchlist } = useWatchlist();

  const isWatching = poolAddress
    ? poolWatchlist.find((pool) => pool.address === poolAddress)
    : tokenWatchlist.find((token) => token.address === tokenMint);

  const handleUpdateWatchlist = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      updateWatchlist({
        is_add: !isWatching,
        watch_type:
          chain === 'hypercore'
            ? WatchListType.HypercoreToken
            : chain === 'hyperevm'
              ? WatchListType.HyperevmToken
              : poolAddress
                ? WatchListType.SolanaPool
                : WatchListType.SolanaToken,
        watch_id: poolAddress ? poolAddress : tokenMint,
        name: symbol,
      });
    },
    [updateWatchlist, isWatching, chain, poolAddress, tokenMint, symbol],
  );

  let finalSymbol = symbol;
  let finalName = name;
  if (chain === 'hypercore') {
    [finalSymbol, finalName] = getDisplaySymbolAndName(symbol, name ?? '');
  }

  return (
    <div
      className={cn(
        'flex flex-[0_1_auto] items-center gap-3 overflow-hidden',
        'py-2 md:py-0',
        onClick && 'cursor-pointer',
        className,
      )}
      onClick={onClick}
    >
      {showStarIcon &&
        (isWatching ? (
          <div
            className="group cursor-pointer rounded-md py-3 transition-colors duration-200"
            onClick={handleUpdateWatchlist}
          >
            <CheckIcon className="text-brand-primary size-3 shrink-0 transition-colors duration-200" />
          </div>
        ) : (
          <div
            className="group cursor-pointer rounded-md py-3 transition-colors duration-200"
            onClick={handleUpdateWatchlist}
          >
            <PlusIcon className="size-3 shrink-0 text-slate-500/50 transition-colors duration-200 group-hover:text-slate-300" />
          </div>
        ))}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="relative size-8">
          <TokenAvatar
            tokenMint={tokenMint}
            src={imageUrl}
            alt={symbol}
            className="rounded-full"
            chain={chain}
            hideSubAvatar={hideSubAvatar}
          />
        </div>
        <div
          className={cn('flex flex-[1] overflow-hidden', {
            'flex-col':
              infoLayout === 'vertical' || infoLayout === 'verticalTokenPage',
            'flex-row gap-2': infoLayout === 'horizontal',
          })}
        >
          {infoLayout === 'vertical' ? (
            <>
              <div className="flex items-center gap-2">
                <span className="flex-shrink-0 text-base text-slate-50">
                  {finalSymbol}
                </span>
                {showCopyIcon && (
                  <CopyIcon
                    value={tokenMint ?? ''}
                    className="text-slate-500"
                  />
                )}
                {showSocial && (
                  <Social
                    website={website}
                    telegram={telegram}
                    twitter={twitter}
                    tokenMint={tokenMint}
                  />
                )}
              </div>
              <div className="group/name flex max-w-[200px] items-center gap-1">
                {/* <Tooltip
                  trigger={
                    <div className="min-w-0 overflow-hidden">
                      <span className="block truncate text-sm text-slate-500">
                        {finalName}
                      </span>
                    </div>
                  }
                > */}
                <span className="block truncate text-xs text-slate-500 md:text-base">
                  {finalName}
                </span>
                {showDropdownIcon && (
                  <ChevronDown className="size-4 shrink-0 text-slate-500 transition-colors duration-200 group-hover/name:text-slate-50" />
                )}
                {/* </Tooltip> */}
              </div>
            </>
          ) : infoLayout === 'verticalTokenPage' ? (
            <>
              <div className="flex items-center gap-2">
                <span className="flex-shrink-0 text-[15px] text-slate-50">
                  {finalSymbol}
                </span>
                {showCopyIcon && (
                  <CopyIcon
                    value={tokenMint ?? ''}
                    className="text-slate-500"
                  />
                )}
              </div>
              <div className="group/name flex max-w-[200px] items-center gap-1">
                {/* <Tooltip
                  trigger={
                    <div className="min-w-0 overflow-hidden">
                      <span className="block truncate text-xs text-slate-500">
                        {finalName}
                      </span>
                    </div>
                  }
                > */}
                <span className="block truncate text-xs text-slate-500 md:text-base">
                  {finalName}
                </span>
                {showDropdownIcon && (
                  <ChevronDown className="size-4 shrink-0 text-slate-500 transition-colors duration-200 group-hover/name:text-slate-50" />
                )}
                {/* </Tooltip> */}
              </div>
            </>
          ) : (
            <>
              <div className="group/name flex max-w-[200px] items-center gap-2">
                <span className="flex-shrink-0 text-base text-slate-50">
                  {finalSymbol}
                </span>
                {/* <Tooltip
                  trigger={
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <span className="block truncate text-base text-slate-500">
                        {finalName}
                      </span>
                    </div>
                  }
                > */}
                <span className="block truncate text-xs text-slate-500 md:text-base">
                  {finalName}
                </span>
                {showDropdownIcon && (
                  <ChevronDown className="size-4 shrink-0 text-slate-500 transition-colors duration-200 group-hover/name:text-slate-50" />
                )}
                {/* </Tooltip> */}
              </div>
              <div className="flex items-center gap-2">
                {showCopyIcon && (
                  <CopyIcon
                    value={tokenMint ?? ''}
                    className="text-slate-500"
                  />
                )}
                {showSocial && (
                  <Social
                    website={website}
                    telegram={telegram}
                    twitter={twitter}
                    tokenMint={tokenMint}
                  />
                )}
              </div>
            </>
          )}
          {/* {data.boosts && (
            <span className="text-[#FFEB0F] flex items-center gap-1 text-xs">
              <BoltIcon className="size-4" />
              {data.boosts}
            </span>
          )}
          {data.is_ads && <CampaignIcon className="size-5" />}
          {data.new_time && (
            <span className="text-[#48BB64] flex items-center gap-1 text-xs">
              <PsychiatryIcon className="size-3.5" />
              {data.new_time}
            </span>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default SpotTokenCard;
