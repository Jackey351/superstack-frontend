import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { SearchMode } from '../../context/useSearch';
// import { ChevronLeft } from 'lucide-react';
// import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import VaultTable from '../../components/VaultTable';

const SearchResultVault = () => {
  // const navigate = useNavigate();
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: [],
    poolsData: [],
    vaultsData: searchResult[SearchMode.Vaults].vaultsData,
  });

  if (
    searchResult[SearchMode.Vaults].vaultsData.length === 0 &&
    !searchResult[SearchMode.Vaults].isLoading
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
        <VaultTable
          vaultsData={searchResult[SearchMode.Vaults].vaultsData}
          isLoading={searchResult[SearchMode.Vaults].isLoading}
          highlightedRowIndex={
            highlightedType === 'vaults' ? highlightedRowIndex : undefined
          }
          handleHoverOnRow={handleHoverOnRow('vaults')}
          highlightedSource={highlightedSource}
        />
      </div>
    </div>
  );
};

export default SearchResultVault;
