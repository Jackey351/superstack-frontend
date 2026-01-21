import { SearchSpotData } from '@/api/markets';

import { trim } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  PerpsSearchTableData,
  usePerpsSearchTableData,
} from '../hooks/usePerpsSearchTableData';
import { AssetType } from '@/types/asset';
import { atom, useAtom } from 'jotai';
import {
  useVaultOrStakeData,
  VaultOrStakeSearchTableData,
} from './useVaultOrStakeData';
import { useSpotsData } from './useSpotsData';
import { usePathname } from 'next/navigation';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import { getDisplaySymbolAndName } from '@/lib/utils';
import { useCWI } from '@/hooks/use-cwi';

export enum SearchMode {
  All = 'All',
  Crypto = 'Crypto',
  Stocks = 'Stocks',
  Commodities = 'Commodities',
  Forex = 'FX',
  Vaults = 'Vaults',
}

export type CryptoSubMode = 'spot' | 'perps';
export type StocksSubMode = 'spot' | 'perps';
export type CommoditiesSubMode = 'spot' | 'perps';
export type ForexSubMode = 'spot' | 'perps';

export const searchModeAtom = atom<SearchMode>(SearchMode.Crypto);
export const cryptoSubModeAtom = atom<CryptoSubMode>('spot');
export const stocksSubModeAtom = atom<StocksSubMode>('perps');
export const commoditiesSubModeAtom = atom<CommoditiesSubMode>('spot');
export const forexSubModeAtom = atom<ForexSubMode>('perps');

export function useSearch() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useAtom(searchModeAtom);
  const [cryptoSubMode, setCryptoSubMode] = useAtom(cryptoSubModeAtom);
  const [stocksSubMode, setStocksSubMode] = useAtom(stocksSubModeAtom);
  const [commoditiesSubMode, setCommoditiesSubMode] = useAtom(
    commoditiesSubModeAtom,
  );
  const [forexSubMode, setForexSubMode] = useAtom(forexSubModeAtom);
  const { perpsData: perpsTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
  });
  const { perpsData: stocksTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Stocks,
  });
  const { perpsData: commoditiesTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Commodities,
  });
  const { perpsData: forexTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Forex,
  });
  const {
    spotsData: hypercoreSpotsData,
    isLoadingSpotsData: isLoadingHypercoreSpotsData,
  } = useSpotsData({
    chain: 'hypercore',
  });
  const {
    spotsData: commoditiesSpotsData,
    isLoadingSpotsData: isLoadingCommoditiesSpotsData,
  } = useSpotsData({
    chain: 'hypercore',
    enabled: true,
    category: 'commodities',
  });
  const fullVaultsData = useVaultOrStakeData();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = usePathname();
  const {
    isLastVisitedMarketHypercore,
    isLastVisitedMarketPerps,
    isOpenOnMarketsPage,
  } = useOpenOnMarketsPage();
  const { isResetOpenOnMarketsPage } = useCWI();

  useEffect(() => {
    if (pathname.includes('stocks') || pathname.includes('/xyz:')) {
      setMode(SearchMode.Stocks);
    } else if (pathname.includes('commodities')) {
      setMode(SearchMode.Commodities);
    } else if (pathname.includes('forex')) {
      setMode(SearchMode.Forex);
    } else if (
      pathname.includes('perps') ||
      (!isOpenOnMarketsPage &&
        !isResetOpenOnMarketsPage &&
        isLastVisitedMarketPerps)
    ) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('perps');
    } else if (pathname.includes('vaults') || pathname.includes('staking')) {
      setMode(SearchMode.Crypto);
    } else if (
      (isOpenOnMarketsPage
        ? pathname === '/'
        : isResetOpenOnMarketsPage && isLastVisitedMarketHypercore) ||
      pathname.includes('hypercore')
    ) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('spot');
    } else if (pathname.includes('perps') || isLastVisitedMarketPerps) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('perps');
    } else if (pathname.includes('vaults')) {
      setMode(SearchMode.Vaults);
    }
  }, [
    isLastVisitedMarketHypercore,
    isLastVisitedMarketPerps,
    isOpenOnMarketsPage,
    isResetOpenOnMarketsPage,
    pathname,
    setMode,
    setCryptoSubMode,
  ]);

  const finalSpotsData = useMemo(() => {
    const data: Array<SearchSpotData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      hypercoreSpotsData.forEach((spot) => {
        // Filter out commodities from crypto spot search
        if (spot.categories?.includes('commodities')) {
          return;
        }

        const [displaySymbol] = getDisplaySymbolAndName(spot.symbol, spot.name);
        const isMatchSymbol = spot.symbol?.toLowerCase().includes(keywords);
        const isMatchDisplaySymbol = displaySymbol
          ?.toLowerCase()
          .includes(keywords);
        const isMatchFullname = spot.name?.toLowerCase().includes(keywords);
        const isMatchAddress = spot.tokenMint?.toLowerCase() === keywords;

        if (
          isMatchSymbol ||
          isMatchFullname ||
          isMatchAddress ||
          isMatchDisplaySymbol
        ) {
          data.push(spot);
        }
      });
    }
    return data;
  }, [hypercoreSpotsData, query]);

  const perpsData = useMemo(() => {
    const data: Array<PerpsSearchTableData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      perpsTableData.forEach((perps) => {
        const isMatchSymbol = perps.perpId.toLowerCase().includes(keywords);
        const isMatchFullname = perps.fullName.toLowerCase().includes(keywords);
        const isMatchAddress = perps.address?.toLowerCase() === keywords;
        if (isMatchSymbol || isMatchFullname || isMatchAddress) {
          data.push(perps);
        }
      });
    }
    return data;
  }, [perpsTableData, query]);

  const stocksData = useMemo(() => {
    const data: Array<PerpsSearchTableData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      stocksTableData.forEach((stock) => {
        const isMatchSymbol = stock.perpId.toLowerCase().includes(keywords);
        const isMatchFullname = stock.fullName.toLowerCase().includes(keywords);
        const isMatchAddress = stock.address?.toLowerCase() === keywords;
        const isMatchDisplaySymbol = stock.displaySymbol
          ?.toLowerCase()
          .includes(keywords);
        if (
          isMatchSymbol ||
          isMatchFullname ||
          isMatchAddress ||
          isMatchDisplaySymbol
        ) {
          data.push(stock);
        }
      });
    }
    return data;
  }, [stocksTableData, query]);

  const commoditiesData = useMemo(() => {
    const data: Array<PerpsSearchTableData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      commoditiesTableData.forEach((commodity) => {
        const isMatchSymbol = commodity.perpId.toLowerCase().includes(keywords);
        const isMatchFullname = commodity.fullName
          .toLowerCase()
          .includes(keywords);
        const isMatchAddress = commodity.address?.toLowerCase() === keywords;
        const isMatchDisplaySymbol = commodity.displaySymbol
          ?.toLowerCase()
          .includes(keywords);
        if (
          isMatchSymbol ||
          isMatchFullname ||
          isMatchAddress ||
          isMatchDisplaySymbol
        ) {
          data.push(commodity);
        }
      });
    }
    return data;
  }, [commoditiesTableData, query]);

  const commoditiesSpotsFilteredData = useMemo(() => {
    const data: SearchSpotData[] = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      commoditiesSpotsData.forEach((spot) => {
        const isMatchName = spot.name?.toLowerCase().includes(keywords);
        const isMatchSymbol = spot.symbol.toLowerCase().includes(keywords);
        const isMatchAddress = spot.tokenMint?.toLowerCase() === keywords;
        if (isMatchName || isMatchSymbol || isMatchAddress) {
          data.push(spot);
        }
      });
    }
    return data;
  }, [commoditiesSpotsData, query]);

  const forexData = useMemo(() => {
    const data: Array<PerpsSearchTableData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      forexTableData.forEach((forex) => {
        const isMatchSymbol = forex.perpId.toLowerCase().includes(keywords);
        const isMatchFullname = forex.fullName.toLowerCase().includes(keywords);
        const isMatchAddress = forex.address?.toLowerCase() === keywords;
        const isMatchDisplaySymbol = forex.displaySymbol
          ?.toLowerCase()
          .includes(keywords);
        if (
          isMatchSymbol ||
          isMatchFullname ||
          isMatchAddress ||
          isMatchDisplaySymbol
        ) {
          data.push(forex);
        }
      });
    }
    return data;
  }, [forexTableData, query]);

  const vaultsData = useMemo(() => {
    const data: Array<VaultOrStakeSearchTableData> = [];
    const keywords = trim(query ?? '').toLowerCase();
    fullVaultsData.forEach((vault) => {
      const isMatchName = vault.name.toLowerCase().includes(keywords);
      const isMatchAddress = vault.address.toLowerCase().includes(keywords);
      if (isMatchName || isMatchAddress) {
        data.push(vault);
      }
    });
    return data;
  }, [fullVaultsData, query]);

  useEffect(() => {
    if (!!query && trim(query).length > 0) {
      navigate('/search/all');
    } else {
      if (location.pathname.includes('/search')) {
        navigate('/');
      }
    }
  }, [location.pathname, navigate, query, mode, cryptoSubMode]);

  return {
    query,
    setQuery,
    mode,
    setMode,
    cryptoSubMode,
    setCryptoSubMode,
    stocksSubMode,
    setStocksSubMode,
    commoditiesSubMode,
    setCommoditiesSubMode,
    forexSubMode,
    setForexSubMode,
    searchResult: {
      crypto: {
        spotsData: finalSpotsData,
        perpsData: perpsData || [],
        isLoadingSpotsData: isLoadingHypercoreSpotsData,
      },
      stocks: {
        stocksData: stocksData || [],
        isLoadingStocksData: false,
      },
      commodities: {
        commoditiesData: commoditiesData || [],
        isLoadingCommoditiesData: false,
        commoditiesSpotsData: commoditiesSpotsFilteredData || [],
        isLoadingCommoditiesSpotsData: isLoadingCommoditiesSpotsData,
      },
      forex: {
        forexData: forexData || [],
        isLoadingForexData: false,
      },
      vaults: {
        vaultsData: vaultsData || [],
        isLoadingVaultsData: false,
      },
    },
  };
}
