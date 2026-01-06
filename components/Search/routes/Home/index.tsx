import PerpsTable from '../../components/PerpsTable';
import SpotTable from '../../components/SpotTable';
import { useHighlighted } from '../../context/useHighlighted';
import { usePoolsData } from '../../context/usePoolsData';
import { useSpotsData } from '../../context/useSpotsData';

import {
  commoditiesSearchFilterAtom,
  forexSearchFilterAtom,
  perpsSearchFilterAtom,
  PerpsTableDataWithExtra,
  stocksSearchFilterAtom,
} from '@/app/perps/hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import { SearchMode } from '../../context/useSearch';
import { useSearchContext } from '../../context/useSearchContext';
import {
  PerpsSearchTableData,
  usePerpsSearchTableData,
} from '../../hooks/usePerpsSearchTableData';
import { AssetType } from '@/types/asset';
import VaultTable from '../../components/VaultTable';
import {
  useVaultOrStakeData,
  VaultOrStakeSearchTableData,
} from '../../context/useVaultOrStakeData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';
import { ChainSelector } from '@/app/markets/crypto/components/Filters/ChainSelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { useMemo } from 'react';
import { useSearchFilterCustom } from '@/components/CustomFilters/atoms';
import { CategorySelector as SpotCategorySelector } from '@/app/markets/crypto/components/Filters/CategorySelector';
import { CategorySelector as PerpsCategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { useAtom } from 'jotai';

const Home = () => {
  const {
    spotsData: hypercoreData,
    isLoadingSpotsData: isLoadingHypercoreData,
  } = useSpotsData({ chain: 'hypercore' });
  const { spotsData: solanaData, isLoadingSpotsData: isLoadingSolanasData } =
    useSpotsData({ chain: 'solana', enabled: !IS_PROD_UAT_ENV });
  const {
    spotsData: commoditiesSpotsData,
    isLoadingSpotsData: isLoadingCommoditiesSpotsData,
  } = useSpotsData({
    chain: 'hypercore',
    enabled: true,
    category: 'commodities',
  });
  const { perpsData } = usePerpsSearchTableData({
    refetchOnMount: false,
  });
  const { perpsData: stocksData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Stocks,
  });
  const { perpsData: commoditiesData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Commodities,
  });
  const { perpsData: forexData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Forex,
  });
  const spotsData = [...hypercoreData, ...(IS_PROD_UAT_ENV ? [] : solanaData)]
    .filter((spot) => !spot.categories?.includes('commodities'))
    .sort((a, b) => b.volume24h - a.volume24h);

  const [filterCustom] = useSearchFilterCustom();
  const [filter] = useAtom(perpsSearchFilterAtom);
  const [stocksFilter] = useAtom(stocksSearchFilterAtom);
  const [commoditiesFilter] = useAtom(commoditiesSearchFilterAtom);
  const [forexFilter] = useAtom(forexSearchFilterAtom);

  const vaultsData = useVaultOrStakeData();
  const isLoadingSpotsData = isLoadingHypercoreData && isLoadingSolanasData;
  const { poolsData } = usePoolsData(4);

  const {
    mode,
    cryptoSubMode,
    setCryptoSubMode,
    stocksSubMode,
    setStocksSubMode,
    commoditiesSubMode,
    setCommoditiesSubMode,
    forexSubMode,
    setForexSubMode,
  } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData,
    perpsData,
    poolsData,
    vaultsData,
    stocksData,
    commoditiesData,
    forexData,
    mode,
  });

  const finalSpotsData = useMemo(() => {
    const data = spotsData;

    if (!data) return data;

    const category = filterCustom.spots.category;
    if (category && category !== 'all') {
      return data.filter((item) => item.categories?.includes(category));
    }

    const chains = filterCustom.spots.chains;
    if (chains.length > 0) {
      return data.filter((item) => chains.includes(item.chain));
    }

    return data;
  }, [filterCustom.spots.category, filterCustom.spots.chains, spotsData]);

  const finalPerpsData = useMemo(() => {
    const data = perpsData.sort((a, b) => b.dayNtlVlm - a.dayNtlVlm);

    const chains = filter.chains;
    if (chains.length > 0) {
      return data.filter((item) =>
        chains.includes(item.chain === 'hyperliquid' ? 'hypercore' : ''),
      );
    }
    return data;
  }, [filter.chains, perpsData]);

  const finalStocksData = useMemo(() => {
    const data = stocksData
      .sort((a, b) => b.dayNtlVlm - a.dayNtlVlm)
      .slice(0, 20) as (PerpsSearchTableData & PerpsTableDataWithExtra)[];

    const chains = stocksFilter.chains;
    if (chains.length > 0) {
      return data.filter((item) =>
        chains.includes(item.chain === 'hyperliquid' ? 'hypercore' : ''),
      );
    }
    return data;
  }, [stocksData, stocksFilter.chains]);

  const finalCommoditiesSpotsData = useMemo(() => {
    const data = commoditiesSpotsData
      .sort((a, b) => b.volume24h - a.volume24h)
      .slice(0, 20);

    if (!data) return data;

    const chains = filterCustom.spots.chains;
    if (chains.length > 0) {
      return data.filter((item) => chains.includes(item.chain));
    }

    return data;
  }, [commoditiesSpotsData, filterCustom.spots.chains]);

  const finalCommoditiesPerpsData = useMemo(() => {
    const data = commoditiesData
      .sort((a, b) => b.dayNtlVlm - a.dayNtlVlm)
      .slice(0, 20) as (PerpsSearchTableData & PerpsTableDataWithExtra)[];

    const chains = commoditiesFilter.chains;
    if (chains.length > 0) {
      return data.filter((item) =>
        chains.includes(item.chain === 'hyperliquid' ? 'hypercore' : ''),
      );
    }
    return data;
  }, [commoditiesData, commoditiesFilter.chains]);

  const finalForexData = useMemo(() => {
    const data = forexData
      .sort((a, b) => b.dayNtlVlm - a.dayNtlVlm)
      .slice(0, 20) as (PerpsSearchTableData & PerpsTableDataWithExtra)[];

    const chains = forexFilter.chains;
    if (chains.length > 0) {
      return data.filter((item) =>
        chains.includes(item.chain === 'hyperliquid' ? 'hypercore' : ''),
      );
    }
    return data;
  }, [forexData, forexFilter.chains]);

  return (
    <div className="flex flex-col overflow-y-auto">
      {mode === SearchMode.Crypto && (
        <>
          {/* Filters */}
          <div className="border-white-100 flex items-center justify-start gap-3 border-b px-4 py-2.5">
            {cryptoSubMode === 'spot' ? (
              <ChainSelector isSearch />
            ) : (
              <PerpsChainSelector filterAtom={perpsSearchFilterAtom} />
            )}
            <SpotPerpsToggle mode={cryptoSubMode} onChange={setCryptoSubMode} />
            {cryptoSubMode === 'spot' ? (
              <div className="hidden items-center gap-3 md:flex">
                <SpotCategorySelector isSearch />
              </div>
            ) : (
              <PerpsCategorySelector filterAtom={perpsSearchFilterAtom} />
            )}
          </div>

          {cryptoSubMode === 'spot' ? (
            <div className="flex h-full flex-1 flex-col">
              <SpotTable
                scrollable={true}
                spotsData={finalSpotsData}
                isLoading={isLoadingSpotsData}
                highlightedRowIndex={
                  highlightedType === 'spot' ? highlightedRowIndex : undefined
                }
                handleHoverOnRow={handleHoverOnRow('spot')}
                highlightedSource={highlightedSource}
              />
            </div>
          ) : (
            <div className="flex h-full flex-1 flex-col">
              <PerpsTable
                scrollable={true}
                perpsData={
                  finalPerpsData as (PerpsSearchTableData &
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
        </>
      )}

      {mode === SearchMode.Stocks && (
        <>
          {/* Filters */}
          <div className="border-white-100 flex items-center justify-start gap-3 border-b px-4 py-2.5">
            {stocksSubMode === 'spot' ? (
              <ChainSelector isSearch />
            ) : (
              <PerpsChainSelector filterAtom={stocksSearchFilterAtom} />
            )}
            <SpotPerpsToggle
              mode={stocksSubMode}
              onChange={setStocksSubMode}
              disableSpot={true}
              spotTooltip="Coming Soon"
            />
          </div>

          <div className="flex h-full flex-1 flex-col">
            <PerpsTable
              scrollable={true}
              perpsData={finalStocksData}
              isLoading={false}
              highlightedRowIndex={
                highlightedType === 'stocks' ? highlightedRowIndex : undefined
              }
              handleHoverOnRow={handleHoverOnRow('stocks')}
              highlightedSource={highlightedSource}
            />
          </div>
        </>
      )}

      {mode === SearchMode.Commodities && (
        <>
          {/* Filters */}
          <div className="border-white-100 flex items-center justify-start gap-3 border-b px-4 py-2.5">
            {commoditiesSubMode === 'spot' ? (
              <ChainSelector isSearch />
            ) : (
              <PerpsChainSelector filterAtom={commoditiesSearchFilterAtom} />
            )}
            <SpotPerpsToggle
              mode={commoditiesSubMode}
              onChange={setCommoditiesSubMode}
            />
          </div>

          <div className="flex h-full flex-1 flex-col">
            {commoditiesSubMode === 'spot' ? (
              <SpotTable
                scrollable={true}
                spotsData={finalCommoditiesSpotsData}
                isLoading={isLoadingCommoditiesSpotsData}
                highlightedRowIndex={
                  highlightedType === 'commodities'
                    ? highlightedRowIndex
                    : undefined
                }
                handleHoverOnRow={handleHoverOnRow('spot')}
                highlightedSource={highlightedSource}
              />
            ) : (
              <PerpsTable
                scrollable={true}
                perpsData={
                  finalCommoditiesPerpsData as (PerpsSearchTableData &
                    PerpsTableDataWithExtra)[]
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
            )}
          </div>
        </>
      )}

      {mode === SearchMode.Forex && (
        <>
          {/* Filters */}
          <div className="border-white-100 flex items-center justify-start gap-3 border-b px-4 py-2.5">
            {forexSubMode === 'spot' ? (
              <ChainSelector isSearch />
            ) : (
              <PerpsChainSelector filterAtom={forexSearchFilterAtom} />
            )}
            <SpotPerpsToggle
              mode={forexSubMode}
              onChange={setForexSubMode}
              disableSpot={true}
              spotTooltip="Coming Soon"
            />
          </div>

          <div className="flex h-full flex-1 flex-col">
            <PerpsTable
              scrollable={true}
              perpsData={
                finalForexData as (PerpsSearchTableData &
                  PerpsTableDataWithExtra)[]
              }
              isLoading={false}
              highlightedRowIndex={
                highlightedType === 'forex' ? highlightedRowIndex : undefined
              }
              handleHoverOnRow={handleHoverOnRow('forex')}
              highlightedSource={highlightedSource}
            />
          </div>
        </>
      )}

      {mode === SearchMode.Vaults && (
        <div className="flex h-full flex-1 flex-col">
          <VaultTable
            scrollable={true}
            vaultsData={
              vaultsData.sort(
                (a, b) => Number(b.tvl ?? 0) - Number(a.tvl ?? 0),
              ) as VaultOrStakeSearchTableData[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'vaults' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('vaults')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
    </div>
  );
};

export default Home;
