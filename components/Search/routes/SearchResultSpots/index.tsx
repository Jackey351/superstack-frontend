import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
// import { ChevronLeft } from 'lucide-react';
import SpotTable from '../../components/SpotTable';
import PerpsTable from '../../components/PerpsTable';
// import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import { cn } from '@/lib/utils';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';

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
      <div className="flex justify-center px-4 pt-3">
        <div className="inline-flex rounded-lg border border-white/10 bg-white/5 p-1">
          <button
            onClick={() => setCryptoSubMode('spot')}
            className={cn(
              'rounded-md border border-transparent px-4 py-1.5 text-sm font-medium transition-all duration-200',
              cryptoSubMode === 'spot'
                ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            Spot
          </button>
          <button
            onClick={() => setCryptoSubMode('perps')}
            className={cn(
              'rounded-md border border-transparent px-4 py-1.5 text-sm font-medium transition-all duration-200',
              cryptoSubMode === 'perps'
                ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            Perps
          </button>
        </div>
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
