'use client';

import { SpotData } from '@/api/markets';
import { TokenTableInnerVirtualList } from '@/components/TradingTables/tables/TokenTableInnerVirtualList';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  spotTimeframeAtom,
  useSpotTableData,
} from '../../hooks/useSpotTableData';

import { useFilterCustom } from '@/components/CustomFilters/atoms';
import { useAtomValue } from 'jotai';
import {
  getSpotTokenLink,
  useSpotTableColumns,
} from '../../hooks/useSpotTableColumns';
import { SpotMobileTable } from './SpotMobileTable';

export const SpotTable = ({
  initialData,
  columnStates,
  category,
}: {
  initialData?: SpotData[];
  columnStates?: Record<string, boolean | undefined>;
  category?: string;
}) => {
  const isMobile = useIsMobile();
  const [offset, setOffset] = useState(0);
  const [isLocalLoading, setIsLocalLoading] = useState(false);
  const [filterCustom] = useFilterCustom();
  const filterPeriod = useAtomValue(spotTimeframeAtom);
  const selectedChain = filterCustom.spots.chains?.[0];
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset offset when filters change
  useEffect(() => {
    setOffset(0);
    setIsLocalLoading(false);
  }, [selectedChain, filterCustom]);
  const { spotData, spotLoading, hasMore, isLoadingMore, hasLoadMoreError } =
    useSpotTableData(
      selectedChain,
      { filterCustom, filterPeriod, category },
      {
        offset: offset,
        initialData,
        refetchInterval: 20 * 1000,
      },
    );
  const { columns } = useSpotTableColumns({
    showAction: true,
    columnStates,
  });

  const handleLoadMore = useCallback(() => {
    setIsLocalLoading(true);
    setOffset((prev) => prev + 200);
  }, []);

  // Reset local loading when remote loading starts or data changes
  useEffect(() => {
    if (isLoadingMore || !isLocalLoading) {
      return;
    }
    // Reset local loading after a short delay if remote loading hasn't started
    const timer = setTimeout(() => {
      setIsLocalLoading(false);
    }, 100);
    return () => clearTimeout(timer);
  }, [isLoadingMore, isLocalLoading]);

  // Reset local loading when we get new data or error
  useEffect(() => {
    if (offset > 0) {
      setIsLocalLoading(false);
    }
  }, [spotData, hasLoadMoreError, offset]);

  const handleSpotClick = useCallback(
    (row: SpotData) => {
      const link = getSpotTokenLink(row);
      if (link) {
        router.push(link);
      }
    },
    [router],
  );

  const isActuallyLoading = isLoadingMore || isLocalLoading || spotLoading;

  return (
    <div
      className="relative flex h-full w-full max-w-[1500px] justify-center overflow-hidden"
      ref={containerRef}
    >
      {isMobile ? (
        <SpotMobileTable
          data={spotData}
          handleSpotClick={handleSpotClick}
          columns={columns}
          isActuallyLoading={isActuallyLoading}
          hasMore={hasMore}
          hasLoadMoreError={hasLoadMoreError}
          handleLoadMore={handleLoadMore}
          selectedChain={selectedChain}
        />
      ) : (
        <div
          className={cn(
            'h-full w-[calc(100vw-32px)] max-w-[calc(100vw-32px)] overflow-y-auto',
            '[&_div[data-slot="table-container"]]:justify-center',
            '[&_div[data-slot="table-container"]]:max-w-[1500px]',
          )}
        >
          <TokenTableInnerVirtualList
            type="spot"
            data={spotData ?? []}
            loading={isActuallyLoading}
            columns={columns}
            onRowClick={handleSpotClick}
            firstColumnClassName="w-[326px] min-w-[326px]"
            selectedChain={selectedChain}
            hasLoadMoreError={hasLoadMoreError}
            handleLoadMore={handleLoadMore}
            hasMore={hasMore}
            offset={offset}
            isFixedActionColumn={false}
          />
        </div>
      )}
    </div>
  );
};
