import {
  // fetchSpotsTrendData,
  // FilterTrend,
  SearchSpotData,
  // searchSpotsData,
  // SpotTimeframe,
} from '@/api/markets';

// import { useQuery } from '@tanstack/react-query';
import { trim } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  PerpsSearchTableData,
  usePerpsSearchTableData,
} from '../hooks/usePerpsSearchTableData';
import { AssetType } from '@/types/asset';
// import { IS_PROD_UAT_ENV } from '@/constants';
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
  Pools = 'Pools',
  Vaults = 'Vaults',
}

export type CryptoSubMode = 'spot' | 'perps';
export type StocksSubMode = 'spot' | 'perps';

export const searchModeAtom = atom<SearchMode>(SearchMode.Crypto);
export const cryptoSubModeAtom = atom<CryptoSubMode>('spot');
export const stocksSubModeAtom = atom<StocksSubMode>('perps');

export function useSearch() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useAtom(searchModeAtom);
  const [cryptoSubMode, setCryptoSubMode] = useAtom(cryptoSubModeAtom);
  const [stocksSubMode, setStocksSubMode] = useAtom(stocksSubModeAtom);
  const { perpsData: perpsTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
  });
  const { perpsData: stocksTableData } = usePerpsSearchTableData({
    refetchOnMount: false,
    asset: AssetType.Stocks,
  });
  const {
    spotsData: hypercoreSpotsData,
    isLoadingSpotsData: isLoadingHypercoreSpotsData,
  } = useSpotsData({
    chain: 'hypercore',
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
    } else if (
      pathname.includes('perps') ||
      (!isOpenOnMarketsPage &&
        !isResetOpenOnMarketsPage &&
        isLastVisitedMarketPerps)
    ) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('perps');
    } else if (pathname.includes('vaults') || pathname.includes('staking')) {
      setMode(SearchMode.Vaults);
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
  // because only hypercore is supported now, so we use frontend search instead of backend search
  // const {
  //   data: spotsData,
  //   isLoading: isLoadingSpotsData,
  //   error: errorSpotsData,
  // } = useQuery({
  //   queryKey: [
  //     'spot-search',
  //     { context: query, ...(IS_PROD_UAT_ENV && { chain: 'hypercore' }) },
  //   ],
  //   queryFn: ({ queryKey: [, params] }) => searchSpotsData(params),
  //   enabled: !!query && trim(query).length > 1,
  // });

  // const {
  //   data: spotData,
  //   isLoading: spotLoading,
  //   error: hasLoadMoreError,
  // } = useQuery({
  //   queryKey: [
  //     'spot-markets-hypercore-trend-data',
  //     {
  //       time: SpotTimeframe.H24,
  //       limit: 300,
  //       chain: 'hypercore',
  //       trend: FilterTrend.Trending,
  //     },
  //   ],
  //   queryFn: ({ queryKey: [, params] }) => fetchSpotsTrendData(params),
  //   enabled: !!query && trim(query).length === 1,
  // });

  // const finalSpotsData = useMemo(() => {
  //   if (query) {
  //     if (trim(query).length > 1) {
  //       return {
  //         tokens:
  //           spotsData?.tokens?.filter((token) =>
  //             IS_PROD_UAT_ENV ? token.chain === 'hypercore' : true,
  //           ) || [],
  //         pools: spotsData?.pools || [],
  //       };
  //     } else {
  //       const keywords = trim(query ?? '').toLowerCase()[0];
  //       return {
  //         tokens:
  //           spotData?.tokens
  //             ?.filter((token) => {
  //               const isMatchSymbol = token?.symbol
  //                 ?.toLowerCase()
  //                 .includes(keywords);
  //               const isMatchNname = token?.name
  //                 ?.toLowerCase()
  //                 .includes(keywords);
  //               return IS_PROD_UAT_ENV
  //                 ? token.chain === 'hypercore' &&
  //                     (isMatchSymbol || isMatchNname)
  //                 : isMatchSymbol || isMatchNname;
  //             })
  //             .slice(0, 20) ||
  //           // .map((token) => ({
  //           //   ...token,
  //           //   price: token.priceUsd,
  //           //   priceChange24h: token.priceChange,
  //           //   volume24h: token.volumeUsd,
  //           //   marketCap: token.marketCapUsd,
  //           //   liquidity: token.liquidityUsd,
  //           // }))
  //           [],
  //         pools: spotData?.pools || [],
  //       };
  //     }
  //   }
  //   return {
  //     tokens: [],
  //     pools: [],
  //   };
  // }, [query, spotData, spotsData]);

  // const finalIsLoadingSpotsData = isLoadingSpotsData || spotLoading;
  // const finalErrorSpotsData = errorSpotsData || hasLoadMoreError;

  const finalSpotsData = useMemo(() => {
    const data: Array<SearchSpotData> = [];
    const keywords = trim(query ?? '').toLowerCase();

    if (keywords) {
      hypercoreSpotsData.forEach((spot) => {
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
      // if (!location.pathname.includes('/search')) {
      if (mode === SearchMode.Crypto) {
        if (cryptoSubMode === 'spot') {
          navigate('/search/tokens');
        } else {
          navigate('/search/perps');
        }
      } else if (mode === SearchMode.Stocks) {
        navigate('/search/stocks');
      } else if (mode === SearchMode.Vaults) {
        navigate('/search/vaults');
      }
      // }
    } else {
      if (location.pathname.includes('/search')) {
        navigate('/');
      }
    }
  }, [location.pathname, navigate, query, mode, cryptoSubMode]);
  useEffect(() => {
    if (location.pathname.includes('/search/all')) {
      setMode(SearchMode.All);
    } else if (location.pathname.includes('/search/tokens')) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('spot');
    } else if (location.pathname.includes('/search/pools')) {
      setMode(SearchMode.Pools);
    } else if (location.pathname.includes('/search/perps')) {
      setMode(SearchMode.Crypto);
      setCryptoSubMode('perps');
    } else if (location.pathname.includes('/search/stocks')) {
      setMode(SearchMode.Stocks);
    }
  }, [location.pathname, setMode, setCryptoSubMode]);

  return {
    query,
    setQuery,
    mode,
    setMode,
    cryptoSubMode,
    setCryptoSubMode,
    stocksSubMode,
    setStocksSubMode,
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
      pools: {
        poolsData: [],
        isLoadingPoolsData: false,
      },
      vaults: {
        vaultsData: vaultsData || [],
        isLoadingVaultsData: false,
      },
    },
  };
}
