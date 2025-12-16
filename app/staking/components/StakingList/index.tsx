import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import StakingCard from './StakingCard';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { StakingSorter } from '../StakingContent/Sorter';
import { useVault } from '@/hooks/use-vault';
import InfiniteScroll from 'react-infinite-scroller';
import { FilterValues } from '@/components/Filter';
import { useCoinPrice } from '@/hooks/use-coin-price';

const pageSize = 15;

const VaultListError = ({ error }: { error: React.ReactNode }) => {
  return (
    <div className="mt-24 flex h-full w-full flex-1 justify-center text-slate-500">
      {error}
    </div>
  );
};

const StakingList: FC<{
  className?: string;
  query: string;
  sorter: StakingSorter;
  sortDirection: 'asc' | 'desc';
  filters: FilterValues;
  positionsOnly: boolean;
}> = ({ className, query, sorter, sortDirection, filters, positionsOnly }) => {
  const {
    stake: { validatorsList },
  } = useVault();
  const { hypeToUsdc, hypeWeiDecimals } = useCoinPrice();
  const isMobile = useIsMobile();
  const [page, setPage] = useState(1);

  const hasActivePositions = useMemo(() => {
    return validatorsList.data.some(
      (validator) => Number(validator.userStake) > 0,
    );
  }, [validatorsList.data]);

  const filteredValidatorList = useMemo(() => {
    const list = validatorsList.data
      .filter((validator) => {
        // Search filter
        if (query) {
          const matchesQuery =
            validator.name.toLowerCase().includes(query.toLowerCase()) ||
            validator.validator.toLowerCase().includes(query.toLowerCase());
          if (!matchesQuery) return false;
        }

        // Total Staked filters (convert to USD display value)
        const totalStaked =
          (Number(validator.stake) / 10 ** hypeWeiDecimals) *
          Number(hypeToUsdc);
        if (
          filters.totalStakedMin &&
          totalStaked < Number(filters.totalStakedMin)
        )
          return false;
        if (
          filters.totalStakedMax &&
          totalStaked > Number(filters.totalStakedMax)
        )
          return false;

        // APR filters (convert to percentage display value)
        const apr = Number(validator.apr ?? 0) * 100;
        if (filters.aprMin && apr < Number(filters.aprMin)) return false;
        if (filters.aprMax && apr > Number(filters.aprMax)) return false;

        // Uptime filters (convert to percentage display value)
        const uptime = Number(validator.uptime ?? 0) * 100;
        if (filters.uptimeMin && uptime < Number(filters.uptimeMin))
          return false;
        if (filters.uptimeMax && uptime > Number(filters.uptimeMax))
          return false;

        // Commission filters (convert to percentage display value)
        const commission = Number(validator.commission) * 100;
        if (filters.commissionMin && commission < Number(filters.commissionMin))
          return false;
        if (filters.commissionMax && commission > Number(filters.commissionMax))
          return false;

        return true;
      })
      .filter((validator) => {
        if (positionsOnly) {
          return Number(validator.userStake) > 0;
        }
        return true;
      })
      .toSorted((a, b) => {
        switch (sorter) {
          case StakingSorter.TotalStaked: {
            if (sortDirection === 'asc') {
              return Number(a.stake) - Number(b.stake);
            }
            return Number(b.stake) - Number(a.stake);
          }
          case StakingSorter.EstimatedAPR: {
            if (sortDirection === 'asc') {
              return Number(a.apr ?? 0) - Number(b.apr ?? 0);
            }
            return Number(b.apr ?? 0) - Number(a.apr ?? 0);
          }
          case StakingSorter.Uptime: {
            if (sortDirection === 'asc') {
              return Number(a.uptime ?? 0) - Number(b.uptime ?? 0);
            }
            return Number(b.uptime ?? 0) - Number(a.uptime ?? 0);
          }
          case StakingSorter.Commission: {
            if (sortDirection === 'asc') {
              return Number(a.commission) - Number(b.commission);
            }
            return Number(b.commission) - Number(a.commission);
          }
        }
      });
    return list;
  }, [
    query,
    sortDirection,
    sorter,
    filters,
    validatorsList.data,
    positionsOnly,
    hypeToUsdc,
    hypeWeiDecimals,
  ]);

  const handleLoadMore = useCallback(
    (page: number) => {
      if (page > Math.ceil(filteredValidatorList.length / pageSize)) return;
      setPage(page);
    },
    [filteredValidatorList.length],
  );

  useEffect(() => {
    setPage(1);
  }, [filteredValidatorList.length]);

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-2', className)}>
      {validatorsList.status === 'error' && (
        <VaultListError error={validatorsList.error?.message} />
      )}
      {validatorsList.status === 'pending' && (
        <div className="flex h-full w-full flex-1 items-center justify-center">
          <Loader2 className="size-4 animate-spin text-slate-500" />
        </div>
      )}
      {validatorsList.status === 'success' &&
        (filteredValidatorList.length === 0 ? (
          <VaultListError
            error={
              positionsOnly && !hasActivePositions
                ? 'No active positions'
                : 'No results found'
            }
          />
        ) : (
          <InfiniteScroll
            pageStart={0}
            key={filteredValidatorList.length}
            loadMore={handleLoadMore}
            hasMore={page < Math.ceil(filteredValidatorList.length / pageSize)}
            loader={
              <div
                key="loader"
                className="flex w-full items-center justify-center py-4 md:col-span-3"
              >
                <Loader2 className="size-4 animate-spin text-slate-500" />
              </div>
            }
            useWindow={false}
            getScrollParent={() =>
              document.querySelector('.main-content-wrapper')
            }
            className={cn(
              'grid w-full gap-5',
              'pt-5',
              isMobile ? 'grid-cols-1' : 'grid-cols-3',
            )}
          >
            {filteredValidatorList.slice(0, page * pageSize).map((item) => (
              <StakingCard data={item} key={item.validator} />
            ))}
          </InfiniteScroll>
        ))}
    </div>
  );
};

export default StakingList;
