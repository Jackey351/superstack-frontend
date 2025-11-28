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

const pageSize = 15;

const UsersVaultList: FC<{
  positionsOnly: boolean;
  query: string;
  sorter: VaultsSorter;
  sortDirection: 'asc' | 'desc';
  className?: string;
}> = ({ positionsOnly, query, sorter, sortDirection, className }) => {
  const {
    vault: { vaultList, userVaultList, userVaultEquities },
  } = useVault();
  const isMobile = useIsMobile();
  const [page, setPage] = useState(1);
  const t = useTranslations();

  const filteredVaultList = useMemo(() => {
    const list = userVaultList
      .filter((vault) => {
        if (!query) return true;
        return (
          vault.summary.name.toLowerCase().includes(query.toLowerCase()) ||
          vault.summary.vaultAddress.toLowerCase().includes(query.toLowerCase())
        );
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

export default UsersVaultList;
