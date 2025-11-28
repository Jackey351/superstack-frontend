import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { SearchMode } from '../../context/useSearch';
// import { ChevronLeft } from 'lucide-react';
import PerpsTable from '../../components/PerpsTable';
// import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';

const SearchResultPerps = () => {
  // const navigate = useNavigate();
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: searchResult[SearchMode.Perps].perpsData,
    poolsData: [],
    vaultsData: [],
  });

  if (
    searchResult[SearchMode.Perps].perpsData.length === 0 &&
    !searchResult[SearchMode.Perps].isLoading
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
          <span>Perps</span>
        </div> */}
        <PerpsTable
          perpsData={
            searchResult[SearchMode.Perps].perpsData as (PerpsSearchTableData &
              PerpsTableDataWithExtra)[]
          }
          isLoading={searchResult[SearchMode.Perps].isLoading}
          highlightedRowIndex={
            highlightedType === 'perps' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('perps')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultPerps;
