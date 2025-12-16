import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import VaultCard from './VaultCard';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { VaultsSorter } from '../VaultsContent/Sorter';
import { useVault } from '@/hooks/use-vault';
import InfiniteScroll from 'react-infinite-scroller';
import VaultListError from './VaultListError';
import { useTranslations } from 'next-intl';
import VaultBaseCard from '../VaultBaseCard';
import { FilterValues } from '@/components/Filter';

const pageSize = 15;

const HyperliquidUsersVaultList: FC<{
  positionsOnly: boolean;
  query: string;
  sorter: VaultsSorter;
  sortDirection: 'asc' | 'desc';
  filters: FilterValues;
  className?: string;
}> = ({ positionsOnly, query, sorter, sortDirection, filters, className }) => {
  const {
    vault: { vaultList, userVaultList, userVaultEquities },
  } = useVault();
  const isMobile = useIsMobile();
  const [page, setPage] = useState(1);
  const t = useTranslations();

  const filteredVaultList = useMemo(() => {
    const list = userVaultList
      .filter((vault) => {
        // Search filter
        if (query) {
          const matchesQuery =
            vault.summary.name.toLowerCase().includes(query.toLowerCase()) ||
            vault.summary.vaultAddress
              .toLowerCase()
              .includes(query.toLowerCase());
          if (!matchesQuery) return false;
        }

        // TVL filters
        const tvl = Number(vault.summary.tvl);
        if (filters.tvlMin && tvl < Number(filters.tvlMin)) return false;
        if (filters.tvlMax && tvl > Number(filters.tvlMax)) return false;

        // APR filters (apr is in decimal, filters are in percentage)
        const apr = vault.apr * 100;
        if (filters.aprMin && apr < Number(filters.aprMin)) return false;
        if (filters.aprMax && apr > Number(filters.aprMax)) return false;

        return true;
      })
      .toSorted((a, b) => {
        switch (sorter) {
          case VaultsSorter.TVL: {
            if (sortDirection === 'asc') {
              return Number(a.summary.tvl) - Number(b.summary.tvl);
            }
            return Number(b.summary.tvl) - Number(a.summary.tvl);
          }
          case VaultsSorter.APR: {
            if (sortDirection === 'asc') {
              return Number(a.apr) - Number(b.apr);
            }
            return Number(b.apr) - Number(a.apr);
          }
        }
      });
    if (positionsOnly) {
      return list.filter((vault) => {
        return userVaultEquities.find(
          (userVault) => userVault.vaultAddress === vault.summary.vaultAddress,
        );
      });
    }
    return list;
  }, [
    positionsOnly,
    query,
    sortDirection,
    sorter,
    filters,
    userVaultEquities,
    userVaultList,
  ]);

  const handleLoadMore = useCallback(
    (page: number) => {
      if (page > Math.ceil(filteredVaultList.length / pageSize)) return;
      setPage(page);
    },
    [filteredVaultList.length],
  );

  useEffect(() => {
    setPage(1);
  }, [filteredVaultList.length]);

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-2', className)}>
      {vaultList.status === 'error' && (
        <VaultListError error={vaultList.error?.message} />
      )}
      {vaultList.status === 'pending' && (
        <div className="flex h-full w-full flex-1 items-center justify-center">
          <Loader2 className="size-4 animate-spin text-slate-500" />
        </div>
      )}
      {vaultList.status === 'success' &&
        (filteredVaultList.length === 0 ? (
          <VaultListError
            error={
              positionsOnly && userVaultEquities.length === 0
                ? t('No active positions')
                : t('No results found')
            }
          />
        ) : (
          <InfiniteScroll
            pageStart={0}
            key={filteredVaultList.length}
            loadMore={handleLoadMore}
            hasMore={page < Math.ceil(filteredVaultList.length / pageSize)}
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
            {filteredVaultList.slice(0, page * pageSize).map((vault) => (
              <VaultCard data={vault} key={vault.summary.vaultAddress} />
            ))}
          </InfiniteScroll>
        ))}
    </div>
  );
};

const LighterUsersVaultList: FC<{
  positionsOnly: boolean;
  query: string;
  sorter: VaultsSorter;
  sortDirection: 'asc' | 'desc';
  filters: FilterValues;
  className?: string;
}> = ({ positionsOnly, query, sorter, sortDirection, filters, className }) => {
  const {
    lighter: { lighterUser },
  } = useVault();
  const isMobile = useIsMobile();
  const [page, setPage] = useState(1);
  const t = useTranslations();

  const filteredVaultList = useMemo(() => {
    const list = lighterUser.data
      .filter((vault) => {
        // Search filter
        if (query) {
          const matchesQuery =
            vault.name.toLowerCase().includes(query.toLowerCase()) ||
            vault.l1_address.toLowerCase().includes(query.toLowerCase());
          if (!matchesQuery) return false;
        }

        // TVL filters
        const tvl = Number(vault.total_asset_value);
        if (filters.tvlMin && tvl < Number(filters.tvlMin)) return false;
        if (filters.tvlMax && tvl > Number(filters.tvlMax)) return false;

        // APR filters (annual_percentage_yield is already in percentage)
        const apr = Number(vault.annual_percentage_yield);
        if (filters.aprMin && apr < Number(filters.aprMin)) return false;
        if (filters.aprMax && apr > Number(filters.aprMax)) return false;

        return true;
      })
      .toSorted((a, b) => {
        switch (sorter) {
          case VaultsSorter.TVL: {
            if (sortDirection === 'asc') {
              return Number(a.total_asset_value) - Number(b.total_asset_value);
            }
            return Number(b.total_asset_value) - Number(a.total_asset_value);
          }
          case VaultsSorter.APR: {
            if (sortDirection === 'asc') {
              return (
                Number(a.annual_percentage_yield) -
                Number(b.annual_percentage_yield)
              );
            }
            return (
              Number(b.annual_percentage_yield) -
              Number(a.annual_percentage_yield)
            );
          }
        }
      });
    // @TODO: Add positions only filter
    if (positionsOnly) {
      return list;
    }
    return list;
  }, [positionsOnly, query, sortDirection, sorter, filters, lighterUser]);

  const handleLoadMore = useCallback(
    (page: number) => {
      if (page > Math.ceil(filteredVaultList.length / pageSize)) return;
      setPage(page);
    },
    [filteredVaultList.length],
  );

  useEffect(() => {
    setPage(1);
  }, [filteredVaultList.length]);

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-2', className)}>
      {lighterUser.isLoading && (
        <div className="flex h-full w-full flex-1 items-center justify-center">
          <Loader2 className="size-4 animate-spin text-slate-500" />
        </div>
      )}
      {!lighterUser.isLoading &&
        (filteredVaultList.length === 0 ? (
          <VaultListError
            error={
              positionsOnly && filteredVaultList.length === 0
                ? t('No active positions')
                : t('No results found')
            }
          />
        ) : (
          <InfiniteScroll
            pageStart={0}
            key={filteredVaultList.length}
            loadMore={handleLoadMore}
            hasMore={page < Math.ceil(filteredVaultList.length / pageSize)}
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
            {filteredVaultList.slice(0, page * pageSize).map((vault) => (
              <VaultBaseCard
                key={vault.account_index}
                name={vault.name}
                description={''}
                href={`/vaults/lighter/${vault.account_index}`}
                actions={[]}
                stats={[
                  {
                    label: t('APR'),
                    value: Number(vault.annual_percentage_yield),
                    suffix: '%',
                    colored: true,
                    showSign: true,
                  },
                  {
                    label: t('TVL'),
                    value: vault.total_asset_value,
                    prefix: '$',
                    noAbbreviationBelow: 10000000000000000000,
                  },
                  {
                    label: t('Position'),
                    value: 0,
                    prefix: '$',
                    noAbbreviationBelow: 10000000000000000000,
                  },
                ]}
              />
            ))}
          </InfiniteScroll>
        ))}
    </div>
  );
};

const UsersVaultList: FC<{
  isLighter: boolean;
  positionsOnly: boolean;
  query: string;
  sorter: VaultsSorter;
  sortDirection: 'asc' | 'desc';
  filters: FilterValues;
  className?: string;
}> = ({
  isLighter,
  positionsOnly,
  query,
  sorter,
  sortDirection,
  filters,
  className,
}) => {
  return isLighter ? (
    <LighterUsersVaultList
      positionsOnly={positionsOnly}
      query={query}
      sorter={sorter}
      sortDirection={sortDirection}
      filters={filters}
      className={className}
    />
  ) : (
    <HyperliquidUsersVaultList
      positionsOnly={positionsOnly}
      query={query}
      sorter={sorter}
      sortDirection={sortDirection}
      filters={filters}
      className={className}
    />
  );
};

export default UsersVaultList;
