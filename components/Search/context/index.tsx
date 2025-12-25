import { SearchPoolsData, SearchSpotData } from '@/api/markets';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { createContext, FC, useCallback, useEffect, useState } from 'react';
import { SearchMode, useSearch, CryptoSubMode } from './useSearch';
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
  searchResult: {
    crypto: {
      spotsData: SearchSpotData[];
      perpsData: PerpsSearchTableData[];
      isLoadingSpotsData: boolean;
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
  searchResult: {
    crypto: {
      spotsData: [],
      perpsData: [],
      isLoadingSpotsData: false,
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
        searchResult,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
