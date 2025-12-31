import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import PerpsTable from '../../components/PerpsTable';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

const SearchResultCommodities = () => {
  const { searchResult, commoditiesSubMode, setCommoditiesSubMode } =
    useSearchContext();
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
    commoditiesData: searchResult.commodities.commoditiesData,
  });

  if (searchResult.commodities.commoditiesData.length === 0) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Spot/Perps Toggle */}
      <div className="border-white-100 flex justify-start border-b px-4 py-2">
        <SpotPerpsToggle
          mode={commoditiesSubMode}
          onChange={setCommoditiesSubMode}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
      </div>

      <div className="flex h-full flex-col">
        <PerpsTable
          perpsData={
            searchResult.commodities.commoditiesData as (PerpsSearchTableData &
              PerpsTableDataWithExtra)[]
          }
          isLoading={searchResult.commodities.isLoadingCommoditiesData}
          highlightedRowIndex={
            highlightedType === 'commodities' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('commodities')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultCommodities;
