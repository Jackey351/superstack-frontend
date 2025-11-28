import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { SearchMode } from '../../context/useSearch';
import { ChevronLeft } from 'lucide-react';
import PoolsTable from '../../components/PoolsTable';
import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';

const SearchResultPools = () => {
  const navigate = useNavigate();
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: [],
    poolsData: searchResult[SearchMode.Pools].poolsData,
    vaultsData: [],
  });

  if (
    searchResult[SearchMode.Pools].poolsData.length === 0 &&
    !searchResult[SearchMode.Pools].isLoading
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 px-3">
          <div onClick={() => navigate('/search/all')}>
            <ChevronLeft className="size-4 cursor-pointer text-slate-500 hover:text-slate-50" />
          </div>
          <span>Pools</span>
        </div>
        <PoolsTable
          poolsData={searchResult[SearchMode.Pools].poolsData}
          isLoading={searchResult[SearchMode.Pools].isLoading}
          highlightedRowIndex={
            highlightedType === 'pools' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('pools')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultPools;
