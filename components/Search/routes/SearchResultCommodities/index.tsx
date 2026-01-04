import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import PerpsTable from '../../components/PerpsTable';
import SpotTable from '../../components/SpotTable';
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
    spotsData: searchResult.commodities.commoditiesSpotsData || [],
    perpsData: [],
    poolsData: [],
    vaultsData: [],
    commoditiesData: searchResult.commodities.commoditiesData,
  });

  if (
    searchResult.commodities.commoditiesData.length === 0 &&
    searchResult.commodities.commoditiesSpotsData.length === 0
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto pt-6">
      {/* Spot/Perps Toggle */}
      <div className="border-white-100 flex justify-start border-b px-4 py-2">
        <SpotPerpsToggle
          mode={commoditiesSubMode}
          onChange={setCommoditiesSubMode}
        />
      </div>

      <div className="flex h-full flex-col">
        {commoditiesSubMode === 'spot' ? (
          <SpotTable
            scrollable={true}
            spotsData={searchResult.commodities.commoditiesSpotsData}
            isLoading={searchResult.commodities.isLoadingCommoditiesSpotsData}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        ) : (
          <PerpsTable
            perpsData={
              searchResult.commodities
                .commoditiesData as (PerpsSearchTableData &
                PerpsTableDataWithExtra)[]
            }
            isLoading={searchResult.commodities.isLoadingCommoditiesData}
            highlightedRowIndex={
              highlightedType === 'commodities'
                ? highlightedRowIndex
                : undefined
            }
            handleHoverOnRow={handleHoverOnRow('commodities')}
            highlightedSource={highlightedSource}
          />
        )}
      </div>
    </div>
  );
};

export default SearchResultCommodities;
