import React, { useEffect, useMemo, useState } from 'react';
import StakingList from '../StakingList';
import Sorter, { StakingSorter } from './Sorter';
import Tabs, { StakingTabs } from './Tabs';
import Search from './Search';
import RewardHistory from '../RewardHistory';
// import StakingHistory from '../StakingHistory';
import { useSearchParams } from 'next/navigation';
import Filter, { FilterField, FilterValues } from '@/components/Filter';

const StakingContent = () => {
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get('tab');
  const searchQuery = searchParams.get('query');
  const [query, setQuery] = useState(searchQuery ?? '');
  const [sorter, setSorter] = useState<StakingSorter>(
    StakingSorter.TotalStaked,
  );
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<FilterValues>({
    totalStakedMin: '',
    totalStakedMax: '',
    aprMin: '',
    aprMax: '',
    uptimeMin: '',
    uptimeMax: '',
    commissionMin: '',
    commissionMax: '',
  });

  const filterFields = useMemo<FilterField[]>(
    () => [
      { key: 'totalStaked', label: 'Total Staked', suffix: '$' },
      { key: 'apr', label: 'Estimated APR', suffix: '%' },
      { key: 'uptime', label: 'Uptime', suffix: '%' },
      { key: 'commission', label: 'Commission', suffix: '%' },
    ],
    [],
  );
  const [activeTab, setActiveTab] = useState<StakingTabs>(
    Object.values(StakingTabs).includes(tabQuery as StakingTabs)
      ? (tabQuery as StakingTabs)
      : StakingTabs.Validators,
  );

  useEffect(() => {
    if (searchQuery) {
      setQuery(searchQuery);
    }
  }, [searchQuery]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap justify-between gap-2 overflow-hidden">
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        {/* {![StakingTabs.RewardHistory, StakingTabs.StakingHistory].includes( */}
        {![StakingTabs.RewardHistory].includes(activeTab) && (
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
      <div className="flex flex-1 flex-col items-center justify-center">
        <StakingList
          query={query}
          sorter={sorter}
          sortDirection={sortDirection}
          filters={filters}
          positionsOnly={activeTab === StakingTabs.ActivePositions}
          className={
            [StakingTabs.ActivePositions, StakingTabs.Validators].includes(
              activeTab,
            )
              ? 'flex-1'
              : 'hidden'
          }
        />
        <RewardHistory
          className={
            activeTab === StakingTabs.RewardHistory ? 'mt-5 flex-1' : 'hidden'
          }
        />
        {/* <StakingHistory
          className={
            activeTab === StakingTabs.StakingHistory ? 'mt-5 flex-1' : 'hidden'
          }
        /> */}
      </div>
    </div>
  );
};

export default StakingContent;
