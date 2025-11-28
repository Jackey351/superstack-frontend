import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
import { SearchMode } from '../../context/useSearch';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router';
import { ChevronRight } from 'lucide-react';
import PoolsTable from '../../components/PoolsTable';
import PerpsTable from '../../components/PerpsTable';
import SpotTable from '../../components/SpotTable';
import { useHighlighted } from '../../context/useHighlighted';
import TokenTableEmptyPlaceholder from '@/components/TokenTableEmptyPlaceholder';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { PerpsSearchTableData } from '../../hooks/usePerpsSearchTableData';

const SearchResultAll = () => {
  const navigate = useNavigate();
  const { searchResult } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: searchResult[SearchMode.Spots].spotsData.slice(0, 4),
    perpsData: searchResult[SearchMode.Perps].perpsData.slice(0, 4),
    poolsData: searchResult[SearchMode.Pools].poolsData.slice(0, 4),
    vaultsData: searchResult[SearchMode.Vaults].vaultsData.slice(0, 4),
  });

  if (
    searchResult[SearchMode.Perps].perpsData.length === 0 &&
    !searchResult[SearchMode.Perps].isLoading &&
    searchResult[SearchMode.Spots].spotsData.length === 0 &&
    !searchResult[SearchMode.Spots].isLoading &&
    searchResult[SearchMode.Pools].poolsData.length === 0 &&
    !searchResult[SearchMode.Pools].isLoading
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex flex-col gap-3 overflow-y-auto">
      {(searchResult[SearchMode.Spots].spotsData.length > 0 ||
        searchResult[SearchMode.Spots].isLoading) && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Tokens</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/tokens')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <SpotTable
            scrollable={false}
            spotsData={searchResult[SearchMode.Spots].spotsData.slice(0, 4)}
            isLoading={searchResult[SearchMode.Spots].isLoading}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {(searchResult[SearchMode.Pools].poolsData.length > 0 ||
        searchResult[SearchMode.Pools].isLoading) && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Pools</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/pools')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <PoolsTable
            scrollable={false}
            poolsData={searchResult[SearchMode.Pools].poolsData.slice(0, 4)}
            isLoading={searchResult[SearchMode.Pools].isLoading}
            highlightedRowIndex={
              highlightedType === 'pools' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('pools')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {(searchResult[SearchMode.Perps].perpsData.length > 0 ||
        searchResult[SearchMode.Perps].isLoading) && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Perps</span>(
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/perps')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
            )
          </div>
          <PerpsTable
            scrollable={false}
            perpsData={
              searchResult[SearchMode.Perps].perpsData.slice(
                0,
                4,
              ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
            }
            isLoading={searchResult[SearchMode.Perps].isLoading}
            highlightedRowIndex={
              highlightedType === 'perps' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('perps')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
    </div>
  );
};

export default SearchResultAll;
