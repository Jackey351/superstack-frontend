import React, { useMemo } from 'react';
import DisplayNumber from '@/components/DisplayNumber';
// import PNLShare from '@/components/PNLShare';
// import ShareIcon from '@/public/share_pnl.svg';
// import { TimeRange } from '@/app/portfolio/Header';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useRouter } from 'next/navigation';
import { getSpotPositionItem } from '@/components/TradingTables/datasource/spot/usePositionDataSource';
import { usePositions } from '@/hooks/use-positions';
import { usePathname } from 'next/navigation';
import { useTokenMint } from '@/hooks/use-token-mint';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

const PositionInfo = () => {
  const { tokenId } = useParsePerpsId();
  const { tokenMint } = useTokenMint();
  const pathname = usePathname();
  const {
    getHyperCorePosition,
    getHyperEVMPosition,
    getSolanaPosition,
    solanaPositionsLoading,
    hyperevmPositionsLoading,
  } = usePositions();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const router = useRouter();

  const positionData = useMemo(() => {
    const data = getSpotPositionItem({
      hypercorePosition: pathname.includes('/hypercore/')
        ? getHyperCorePosition({ pairName: tokenId })
        : undefined,
      solanaPosition:
        pathname.includes('/spot/') ||
        pathname.includes(`/${process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL}`)
          ? getSolanaPosition({ tokenMint })
          : undefined,
      hyperevmPosition: pathname.includes('/hyperevm/')
        ? getHyperEVMPosition({ tokenMint: tokenId })
        : undefined,
      hyperCoreMarketData,
      hyperliquidUserData,
      router,
    });
    return (
      data.hypercorePositionItem ||
      data.solanaPositionItem ||
      data.hyperevmPositionItem
    );
  }, [
    getHyperCorePosition,
    getHyperEVMPosition,
    getSolanaPosition,
    hyperCoreMarketData,
    hyperliquidUserData,
    router,
    tokenId,
    pathname,
    tokenMint,
  ]);

  const isMobile = useIsMobile();

  const isLoading = solanaPositionsLoading || hyperevmPositionsLoading;

  return (
    <div
      className={cn(
        'flex w-full basis-12 items-center gap-0 border-b text-xs text-slate-400',
        isMobile && 'mt-2 rounded-lg border bg-white/4',
      )}
    >
      <div className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 border-r">
        <span className="">Invested</span>
        <span>
          {!isLoading ? (
            <DisplayNumber
              prefix="$"
              amount={positionData?.boughtInUsd || 0}
              colored
              className="font-mono"
            />
          ) : (
            <DefaultSkeleton innerClassName="w-10" />
          )}
        </span>
      </div>
      <div className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 border-r">
        <span className="">Sold</span>
        <span>
          {!isLoading ? (
            <DisplayNumber
              prefix="$"
              amount={positionData?.soldInUsd || 0}
              className={cn(
                'font-mono',
                (positionData?.soldInUsd ?? 0) > 0
                  ? 'text-red-400'
                  : 'text-slate-500',
              )}
            />
          ) : (
            <DefaultSkeleton innerClassName="w-10" />
          )}
        </span>
      </div>
      <div className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5 border-r">
        <span className="">Remaining</span>
        <span>
          {!isLoading ? (
            <DisplayNumber
              prefix="$"
              amount={positionData?.remainingInUsd || 0}
              className={cn(
                'font-mono',
                (positionData?.remainingInUsd ?? 0) > 0
                  ? 'text-slate-50'
                  : 'text-slate-500',
              )}
            />
          ) : (
            <DefaultSkeleton innerClassName="w-10" />
          )}
        </span>
      </div>
      <div className="flex h-14 flex-1 flex-col items-center justify-center gap-0.5">
        <div className="flex items-center gap-1">
          <span className="">PnL</span>
          {/* {totalPnlUsd > 0 && (
            <PNLShare
              timeFrame={TimeRange.ALL}
              bought={totalInvestedUsd}
              sold={totalSoldUsd}
              trigger={
                <ShareIcon className="text-brand-primary size-4 cursor-pointer" />
              }
              pnl={totalPnlUsd}
              pnlPercentage={totalPnlPercentage}
            />
          )} */}
        </div>
        <span>
          {!isLoading ? (
            <DisplayNumber
              prefix="$"
              amount={positionData?.pnlInUsd || 0}
              colored
              className="font-mono"
            />
          ) : (
            <DefaultSkeleton innerClassName="w-10" />
          )}
        </span>
      </div>
    </div>
  );
};

export default PositionInfo;
