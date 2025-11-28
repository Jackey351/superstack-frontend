import { SpotData } from '@/api/markets';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LoaderIcon } from 'lucide-react';
import { useSpotTableColumns } from '../../hooks/useSpotTableColumns';

export const SpotMobileTable = ({
  data,
  handleSpotClick,
  columns,
  isActuallyLoading,
  hasMore,
  hasLoadMoreError,
  handleLoadMore,
  selectedChain,
}: {
  data?: SpotData[];
  handleSpotClick: (row: SpotData) => void;
  columns: ReturnType<typeof useSpotTableColumns>['columns'];
  isActuallyLoading: boolean;
  hasMore: boolean;
  hasLoadMoreError: boolean;
  handleLoadMore: () => void;
  selectedChain: string;
}) => {
  return (
    <div className="relative h-full w-full overflow-y-auto pb-10">
      {data &&
        data.map((row, index) => (
          <div
            className={cn(
              'border-white-200 -mt-1 flex min-h-25 w-full flex-col items-center gap-2 overflow-hidden border-b px-4 py-3',
            )}
            key={index}
            onClick={() => handleSpotClick(row)}
          >
            <div className="flex w-full items-center justify-between gap-2">
              {(() => {
                const col = columns.find(
                  (col) =>
                    !col.mobile?.hidden && col.mobile?.position === 'topLeft',
                );
                return col?.mobile?.render?.(row) ?? col?.cell(row);
              })()}
              {(() => {
                const col = columns.find(
                  (col) =>
                    !col.mobile?.hidden && col.mobile?.position === 'topRight',
                );
                return col?.mobile?.render?.(row) ?? col?.cell(row);
              })()}
            </div>
            <div className="flex w-full items-center justify-between gap-2 overflow-hidden">
              <div className="hide-scrollbar flex flex-[1_1_auto] items-center justify-start gap-2 overflow-auto">
                {columns
                  .filter(
                    (col) =>
                      !col.mobile?.hidden &&
                      col.mobile?.position === 'bottomLeft',
                  )
                  .map((col) => col.mobile?.render?.(row) ?? col.cell(row))}
              </div>
              <div className="">
                {(() => {
                  const col = columns.find(
                    (col) =>
                      !col.mobile?.hidden &&
                      col.mobile?.position === 'bottomRight',
                  );
                  return col?.mobile?.render?.(row) ?? col?.cell(row);
                })()}
              </div>
            </div>
          </div>
        ))}
      {/* Mobile Loading Skeleton */}
      {isActuallyLoading &&
        Array.from({ length: 3 }).map((_, skeletonIndex) => (
          <div
            key={`mobile-skeleton-${skeletonIndex}`}
            className="border-white-200 -mt-1 flex min-h-25 w-full flex-col items-center gap-2 overflow-hidden border-b px-4 py-3"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <MarketSkeleton className="h-8 w-32" />
              <DefaultSkeleton className="h-6 w-16" />
            </div>
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex gap-2">
                <DefaultSkeleton className="h-4 w-12" />
                <DefaultSkeleton className="h-4 w-16" />
              </div>
              <DefaultSkeleton className="h-5 w-20" />
            </div>
          </div>
        ))}

      {/* Mobile Load More Error */}
      {selectedChain === 'solana' && hasLoadMoreError && (
        <div className="flex flex-col items-center gap-3 py-6">
          <span className="text-sm text-red-500">Failed to load more data</span>
          <Button
            variant="link"
            onClick={handleLoadMore}
            className="flex items-center gap-2 text-sm"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Mobile Load More Button */}
      {selectedChain === 'solana' && hasMore && !hasLoadMoreError && (
        <div className="flex justify-center py-6">
          <Button
            variant="link"
            disabled={isActuallyLoading}
            onClick={handleLoadMore}
            className="flex items-center gap-2"
          >
            {isActuallyLoading && (
              <LoaderIcon className="size-4 animate-spin" />
            )}
            {isActuallyLoading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  );
};
