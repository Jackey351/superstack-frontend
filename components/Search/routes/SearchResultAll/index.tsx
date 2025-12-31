import React from 'react';
import { useSearchContext } from '../../context/useSearchContext';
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
    spotsData: searchResult.crypto.spotsData.slice(0, 4),
    perpsData: searchResult.crypto.perpsData.slice(0, 4),
    poolsData: searchResult.pools.poolsData.slice(0, 4),
    vaultsData: searchResult.vaults.vaultsData.slice(0, 4),
    stocksData: searchResult.stocks.stocksData.slice(0, 4),
    commoditiesData: searchResult.commodities.commoditiesData.slice(0, 4),
    forexData: searchResult.forex.forexData.slice(0, 4),
  });

  if (
    searchResult.crypto.perpsData.length === 0 &&
    searchResult.crypto.spotsData.length === 0 &&
    !searchResult.crypto.isLoadingSpotsData &&
    searchResult.pools.poolsData.length === 0 &&
    searchResult.stocks.stocksData.length === 0 &&
    searchResult.commodities.commoditiesData.length === 0 &&
    searchResult.forex.forexData.length === 0
  ) {
    return <TokenTableEmptyPlaceholder />;
  }

  return (
    <div className="flex flex-col gap-3 overflow-y-auto">
      {(searchResult.crypto.spotsData.length > 0 ||
        searchResult.crypto.isLoadingSpotsData) && (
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
            spotsData={searchResult.crypto.spotsData.slice(0, 4)}
            isLoading={searchResult.crypto.isLoadingSpotsData}
            highlightedRowIndex={
              highlightedType === 'spot' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('spot')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {searchResult.pools.poolsData.length > 0 && (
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
            poolsData={searchResult.pools.poolsData.slice(0, 4)}
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'pools' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('pools')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {searchResult.crypto.perpsData.length > 0 && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Perps</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/perps')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <PerpsTable
            scrollable={false}
            perpsData={
              searchResult.crypto.perpsData.slice(
                0,
                4,
              ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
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
      {searchResult.stocks.stocksData.length > 0 && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Stocks</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/stocks')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <PerpsTable
            scrollable={false}
            perpsData={
              searchResult.stocks.stocksData.slice(
                0,
                4,
              ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'stocks' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('stocks')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {searchResult.commodities.commoditiesData.length > 0 && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Commodities</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/commodities')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <PerpsTable
            scrollable={false}
            perpsData={
              searchResult.commodities.commoditiesData.slice(
                0,
                4,
              ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'commodities'
                ? highlightedRowIndex
                : undefined
            }
            handleHoverOnRow={handleHoverOnRow('commodities')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
      {searchResult.forex.forexData.length > 0 && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-4">
            <span>Forex</span>
            <Button
              variant="text"
              className="gap-0"
              onClick={() => navigate('/search/forex')}
            >
              <span>More</span>
              <ChevronRight />
            </Button>
          </div>
          <PerpsTable
            scrollable={false}
            perpsData={
              searchResult.forex.forexData.slice(
                0,
                4,
              ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'forex' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('forex')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
    </div>
  );
};

export default SearchResultAll;
