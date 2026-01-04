import { SearchPoolsData, SearchSpotData } from '@/api/markets';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { createContext, FC, useCallback, useEffect, useState } from 'react';
import {
  SearchMode,
  useSearch,
  CryptoSubMode,
  StocksSubMode,
  CommoditiesSubMode,
  ForexSubMode,
} from './useSearch';
import { PerpsSearchTableData } from '../hooks/usePerpsSearchTableData';
import { VaultOrStakeSearchTableData } from './useVaultOrStakeData';

const searchHistoryAtom = atomWithStorage<SearchHistory[]>(
  'search-history',
  [],
  undefined,
  {
    getOnInit: true,
  },
);

export interface SearchHistory {
  type: 'spot' | 'perps' | 'pool' | 'vault' | 'validator';
  image?: string;
  title: string;
  url: string;
  subTitle?: string;
  perpsIconName?: string;
  createdAt?: number;
  chain?: string;
}
export const SearchContext = createContext<{
  onClose: () => void;
  history: SearchHistory[];
  setHistory: (cb: (prev: SearchHistory[]) => SearchHistory[]) => void;
  addHistory: (newHistory: SearchHistory) => void;
  clearHistory: () => void;
  query: string;
  setQuery: (query: string) => void;
  mode: SearchMode;
  setMode: (mode: SearchMode) => void;
  cryptoSubMode: CryptoSubMode;
  setCryptoSubMode: (mode: CryptoSubMode) => void;
  stocksSubMode: StocksSubMode;
  setStocksSubMode: (mode: StocksSubMode) => void;
  commoditiesSubMode: CommoditiesSubMode;
  setCommoditiesSubMode: (mode: CommoditiesSubMode) => void;
  forexSubMode: ForexSubMode;
  setForexSubMode: (mode: ForexSubMode) => void;
  searchResult: {
    crypto: {
      spotsData: SearchSpotData[];
      perpsData: PerpsSearchTableData[];
      isLoadingSpotsData: boolean;
    };
    stocks: {
      stocksData: PerpsSearchTableData[];
      isLoadingStocksData: boolean;
    };
    commodities: {
      commoditiesData: PerpsSearchTableData[];
      isLoadingCommoditiesData: boolean;
      commoditiesSpotsData: SearchSpotData[];
      isLoadingCommoditiesSpotsData: boolean;
    };
    forex: {
      forexData: PerpsSearchTableData[];
      isLoadingForexData: boolean;
    };
    pools: {
      poolsData: SearchPoolsData[];
      isLoadingPoolsData: boolean;
    };
    vaults: {
      vaultsData: VaultOrStakeSearchTableData[];
      isLoadingVaultsData: boolean;
    };
  };
}>({
  onClose: () => {},
  history: [],
  setHistory: () => {},
  addHistory: () => {},
  clearHistory: () => {},
  query: '',
  setQuery: () => {},
  mode: SearchMode.All,
  setMode: () => {},
  cryptoSubMode: 'spot',
  setCryptoSubMode: () => {},
  stocksSubMode: 'perps',
  setStocksSubMode: () => {},
  commoditiesSubMode: 'perps',
  setCommoditiesSubMode: () => {},
  forexSubMode: 'perps',
  setForexSubMode: () => {},
  searchResult: {
    crypto: {
      spotsData: [],
      perpsData: [],
      isLoadingSpotsData: false,
    },
    stocks: {
      stocksData: [],
      isLoadingStocksData: false,
    },
    commodities: {
      commoditiesData: [],
      isLoadingCommoditiesData: false,
      commoditiesSpotsData: [],
      isLoadingCommoditiesSpotsData: false,
    },
    forex: {
      forexData: [],
      isLoadingForexData: false,
    },
    pools: {
      poolsData: [],
      isLoadingPoolsData: false,
    },
    vaults: {
      vaultsData: [],
      isLoadingVaultsData: false,
    },
  },
});

export const SearchProvider: FC<{
  children: React.ReactNode;
  onClose: () => void;
  isOpen: boolean;
}> = ({ children, onClose, isOpen }) => {
  const [history, setHistory] = useAtom(searchHistoryAtom);
  const [isMounted, setIsMounted] = useState(false);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const addHistory = useCallback(
    (newHistory: SearchHistory) => {
      setHistory((prev) => {
        const oldHistory = prev.find((item) => item.url === newHistory.url);
        if (oldHistory) {
          oldHistory.createdAt = Date.now();
          return [...prev];
        }
        return [...prev, { ...newHistory, createdAt: Date.now() }];
      });
    },
    [setHistory],
  );

  const {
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
    searchResult,
  } = useSearch();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen, setMode, setQuery]);

  if (!isMounted) {
    return null;
  }

  return (
    <SearchContext.Provider
      value={{
        onClose,
        history,
        setHistory,
        addHistory,
        clearHistory,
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
        searchResult,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
