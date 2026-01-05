import React, { useMemo } from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import PerpsTable from '../../components/PerpsTable';
import SpotTable from '../../components/SpotTable';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';
import { SearchMode } from '../../context/useSearch';

const SearchResultAll = () => {
  const { searchResult } = useSearchContext();

  const allSpotsData = useMemo(() => {
    return [
      ...searchResult.crypto.spotsData,
      ...searchResult.commodities.commoditiesSpotsData,
    ];
  }, [
    searchResult.commodities.commoditiesSpotsData,
    searchResult.crypto.spotsData,
  ]);

  const allPerpsData = useMemo(() => {
    return [
      ...searchResult.crypto.perpsData,
      ...searchResult.stocks.stocksData,
      ...searchResult.commodities.commoditiesData,
      ...searchResult.forex.forexData,
    ].sort((a, b) => b.dayNtlVlm - a.dayNtlVlm);
  }, [
    searchResult.crypto.perpsData,
    searchResult.stocks.stocksData,
    searchResult.commodities.commoditiesData,
    searchResult.forex.forexData,
  ]);

  const spotsDataLimited = allSpotsData.slice(0, 5);
  const perpsDataLimited = allPerpsData.slice(0, 5);

  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: spotsDataLimited,
    perpsData: perpsDataLimited,
    poolsData: [],
    vaultsData: [],
    stocksData: [],
    commoditiesData: [],
    forexData: [],
    mode: SearchMode.Crypto,
    isFilledState: true,
  });

  if (
    allSpotsData.length === 0 &&
    allPerpsData.length === 0 &&
    !searchResult.crypto.isLoadingSpotsData
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex flex-col overflow-y-auto">
      <div className="flex h-full flex-1 flex-col gap-4">
        {/* Spot Section */}
        <div className="flex flex-1 flex-col">
          <div className="px-4 py-2 text-sm text-slate-50">Spot</div>
          <SpotTable
            scrollable={false}
            spotsData={spotsDataLimited}
            isLoading={searchResult.crypto.isLoadingSpotsData}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        </div>

        {/* Perps Section */}
        <div className="flex flex-1 flex-col">
          <div className="px-4 py-2 text-sm text-slate-50">Perps</div>
          <PerpsTable
            scrollable={false}
            perpsData={
              perpsDataLimited as (PerpsSearchTableData &
                PerpsTableDataWithExtra)[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'perps' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('perps')}
            highlightedSource={highlightedSource}
          />
        </div>
      </div>
    </div>
  );
};

export default SearchResultAll;
