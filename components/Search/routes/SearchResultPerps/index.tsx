import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import VaultTable from '../../components/VaultTable';

const SearchResultVault = () => {
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: [],
    vaultsData: searchResult.vaults.vaultsData,
  });

  if (searchResult.vaults.vaultsData.length === 0) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex h-full flex-col">
        <VaultTable
          vaultsData={searchResult.vaults.vaultsData}
          isLoading={false}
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
