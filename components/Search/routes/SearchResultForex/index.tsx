import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import PerpsTable from '../../components/PerpsTable';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

const SearchResultForex = () => {
  const { searchResult, forexSubMode, setForexSubMode } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: [],
    poolsData: [],
    vaultsData: [],
    forexData: searchResult.forex.forexData,
  });

  if (searchResult.forex.forexData.length === 0) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Spot/Perps Toggle */}
      <div className="border-white-100 flex justify-start border-b px-4 py-2">
        <SpotPerpsToggle
          mode={forexSubMode}
          onChange={setForexSubMode}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
      </div>

      <div className="flex h-full flex-col">
        <PerpsTable
          perpsData={
            searchResult.forex.forexData as (PerpsSearchTableData &
              PerpsTableDataWithExtra)[]
          }
          isLoading={searchResult.forex.isLoadingForexData}
          highlightedRowIndex={
            highlightedType === 'forex' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('forex')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultForex;
