import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
// import { ChevronLeft } from 'lucide-react';
import SpotTable from '../../components/SpotTable';
import PerpsTable from '../../components/PerpsTable';
// import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

const SearchResultSpots = () => {
  // const navigate = useNavigate();
  const { searchResult, cryptoSubMode, setCryptoSubMode } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: searchResult.spotsData,
    perpsData: searchResult.perpsData,
    poolsData: [],
    vaultsData: [],
  });

  const currentData =
    cryptoSubMode === 'spot' ? searchResult.spotsData : searchResult.perpsData;
  const isLoading = cryptoSubMode === 'spot' && searchResult.isLoadingSpotsData;

  if (currentData.length === 0 && !isLoading) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto">
      {/* Spot/Perps Toggle */}
      <div className="flex justify-start px-4 pt-2">
        <SpotPerpsToggle mode={cryptoSubMode} onChange={setCryptoSubMode} />
      </div>

      <div className="flex h-full flex-col">
        {cryptoSubMode === 'spot' ? (
          <SpotTable
            spotsData={searchResult.spotsData}
            isLoading={searchResult.isLoadingSpotsData}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        ) : (
          <PerpsTable
            perpsData={
              searchResult.perpsData as (PerpsSearchTableData &
                PerpsTableDataWithExtra)[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'perps' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('perps')}
            highlightedSource={highlightedSource}
          />
        )}
      </div>
    </div>
  );
};

export default SearchResultSpots;
