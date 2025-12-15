import React, { FC, useEffect, useMemo, useState } from 'react';
import UsersVaultList from '../VaultList/UsersVaultList';
import Sorter, { VaultsSorter } from './Sorter';
import Tabs, { VaultsTabs } from './Tabs';
import Search from './Search';
import VaultHistory from '../VaultHistory';
import BaseVaultList from '../VaultList/BaseVaultList';
import PositionList from '../VaultList/PositionList';
import { useSearchParams } from 'next/navigation';
import HyperbeatVaultPoints from '../HyperbeatVaultPoints';
import Filter, { FilterField, FilterValues } from '@/components/Filter';

const VaultsContent: FC<{ isRootPage?: boolean; isLighter?: boolean }> = ({
  isRootPage,
  isLighter = false,
}) => {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get('tab');
  const [query, setQuery] = useState('');
  const [sorter, setSorter] = useState<VaultsSorter>(VaultsSorter.TVL);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<FilterValues>({
    tvlMin: '',
    tvlMax: '',
    aprMin: '',
    aprMax: '',
  });

  const filterFields = useMemo<FilterField[]>(
    () => [
      { key: 'tvl', label: 'TVL', suffix: '$' },
      { key: 'apr', label: 'APR', suffix: '%' },
    ],
    [],
  );

  const [activeTab, setActiveTab] = useState<VaultsTabs>(
    Object.values(VaultsTabs).includes(tabQuery as VaultsTabs)
      ? (tabQuery as VaultsTabs)
      : VaultsTabs.Vaults,
  );

  useEffect(() => {
    if (tabQuery) {
      setActiveTab(
        Object.values(VaultsTabs).includes(tabQuery as VaultsTabs)
          ? (tabQuery as VaultsTabs)
          : VaultsTabs.Vaults,
      );
    }
  }, [tabQuery]);

  return (
    <div className="vaults-content flex flex-1 flex-col">
      <div className="flex flex-wrap justify-between gap-2 overflow-hidden">
        <Tabs activeTab={activeTab} isRootPage={isRootPage} />
        {!isRootPage && (
          <div className="flex gap-2">
            <Sorter
              currentSorter={sorter}
              currentSortDirection={sortDirection}
              setSorter={setSorter}
              setSortDirection={setSortDirection}
            />
            <Filter
              fields={filterFields}
              filters={filters}
              setFilters={setFilters}
            />
            <Search query={query} onChange={setQuery} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center">
        {activeTab === VaultsTabs.Vaults &&
          (isRootPage ? (
            <BaseVaultList
              className={activeTab === VaultsTabs.Vaults ? '' : 'hidden'}
            />
          ) : (
            <UsersVaultList
              isLighter={isLighter}
              positionsOnly={false}
              query={query}
              sorter={sorter}
              sortDirection={sortDirection}
              filters={filters}
              className={activeTab === VaultsTabs.Vaults ? 'flex-1' : 'hidden'}
            />
          ))}
        {activeTab === VaultsTabs.ActivePositions &&
          (isRootPage ? (
            <PositionList
              className={
                activeTab === VaultsTabs.ActivePositions ? '' : 'hidden'
              }
            />
          ) : (
            <UsersVaultList
              isLighter={isLighter}
              positionsOnly={true}
              query={query}
              sorter={sorter}
              sortDirection={sortDirection}
              filters={filters}
              className={
                activeTab === VaultsTabs.ActivePositions ? 'flex-1' : 'hidden'
              }
            />
          ))}
        {activeTab === VaultsTabs.Points && (
          <HyperbeatVaultPoints
            className={
              activeTab === VaultsTabs.Points ? 'mt-5 flex-1' : 'hidden'
            }
          />
        )}
        {activeTab === VaultsTabs.History && (
          <VaultHistory
            className={
              activeTab === VaultsTabs.History ? 'mt-5 flex-1' : 'hidden'
            }
          />
        )}
      </div>
    </div>
  );
};

export default VaultsContent;
