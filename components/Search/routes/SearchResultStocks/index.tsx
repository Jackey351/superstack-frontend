import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import PerpsTable from '../../components/PerpsTable';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

const SearchResultStocks = () => {
  const { searchResult, stocksSubMode, setStocksSubMode } = useSearchContext();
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
    stocksData: searchResult.stocks.stocksData,
  });

  if (searchResult.stocks.stocksData.length === 0) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Spot/Perps Toggle */}
      <div className="border-white-100 flex justify-start border-b px-4 py-2">
        <SpotPerpsToggle
          mode={stocksSubMode}
          onChange={setStocksSubMode}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
      </div>

      <div className="flex h-full flex-col">
        <PerpsTable
          perpsData={
            searchResult.stocks.stocksData as (PerpsSearchTableData &
              PerpsTableDataWithExtra)[]
          }
          isLoading={searchResult.stocks.isLoadingStocksData}
          highlightedRowIndex={
            highlightedType === 'stocks' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('stocks')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultStocks;
