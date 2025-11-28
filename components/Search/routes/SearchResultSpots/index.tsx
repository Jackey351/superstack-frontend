import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { SearchMode } from '../../context/useSearch';
// import { ChevronLeft } from 'lucide-react';
import SpotTable from '../../components/SpotTable';
// import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';

const SearchResultSpots = () => {
  // const navigate = useNavigate();
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: searchResult[SearchMode.Spots].spotsData,
    perpsData: [],
    poolsData: [],
    vaultsData: [],
  });

  if (
    searchResult[SearchMode.Spots].spotsData.length === 0 &&
    !searchResult[SearchMode.Spots].isLoading
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto">
      <div className="flex h-full flex-col">
        {/* <div className="flex items-center gap-2 px-3">
          <div onClick={() => navigate('/search/all')}>
            <ChevronLeft className="size-4 cursor-pointer text-slate-500 hover:text-slate-50" />
          </div>
          <span>Tokens</span>
        </div> */}
        <SpotTable
          spotsData={searchResult[SearchMode.Spots].spotsData}
          isLoading={searchResult[SearchMode.Spots].isLoading}
          highlightedRowIndex={
            highlightedType === 'spot' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('spot')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultSpots;
