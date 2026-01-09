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
    ].sort((a, b) => b.volume24h - a.volume24h);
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

  const hasSpotResults = spotsDataLimited.length > 0;
  const hasPerpsResults = perpsDataLimited.length > 0;
  const isLoading = searchResult.crypto.isLoadingSpotsData;

  if (!hasSpotResults && !hasPerpsResults && !isLoading) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex flex-col overflow-y-auto">
      <div className="flex h-full flex-1 flex-col gap-4">
        {/* Spot Section - only show if there are results */}
        {hasSpotResults && (
          <div className="flex flex-1 flex-col">
            <div className="px-4 pt-3 pb-2 text-sm text-slate-50">Spot</div>
            <SpotTable
              scrollable={false}
              spotsData={spotsDataLimited}
              isLoading={isLoading}
              highlightedRowIndex={
                highlightedType === 'spot' ? highlightedRowIndex : undefined
              }
              handleHoverOnRow={handleHoverOnRow('spot')}
              highlightedSource={highlightedSource}
            />
          </div>
        )}

        {/* Perps Section - only show if there are results */}
        {hasPerpsResults && (
          <div className="flex flex-1 flex-col">
            <div
              className={`px-4 pb-2 text-sm text-slate-50 ${!hasSpotResults ? 'pt-3' : ''}`}
            >
              Perps
            </div>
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
        )}
      </div>
    </div>
  );
};

export default SearchResultAll;
