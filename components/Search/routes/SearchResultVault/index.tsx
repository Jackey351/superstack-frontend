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

const SearchResultPerps = () => {
  // const navigate = useNavigate();

  const { mode, searchResult, cryptoSubMode, setCryptoSubMode } =
    useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: searchResult.crypto.spotsData,
    perpsData: searchResult.crypto.perpsData,
    poolsData: [],
    vaultsData: [],
    mode,
  });

  const currentData =
    cryptoSubMode === 'spot'
      ? searchResult.crypto.spotsData
      : searchResult.crypto.perpsData;
  const isLoading =
    cryptoSubMode === 'spot' && searchResult.crypto.isLoadingSpotsData;

  if (currentData.length === 0 && !isLoading) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Spot/Perps Toggle */}
      <div className="border-white-100 flex justify-start border-b px-4 py-2">
        <SpotPerpsToggle mode={cryptoSubMode} onChange={setCryptoSubMode} />
      </div>

      <div className="flex h-full flex-col">
        {cryptoSubMode === 'spot' ? (
          <SpotTable
            spotsData={searchResult.crypto.spotsData}
            isLoading={searchResult.crypto.isLoadingSpotsData}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        ) : (
          <PerpsTable
            perpsData={
              searchResult.crypto.perpsData as (PerpsSearchTableData &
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

export default SearchResultPerps;
