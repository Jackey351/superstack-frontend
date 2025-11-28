import { SearchPoolsData, SearchSpotData } from '@/api/markets';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { createContext, FC, useCallback, useEffect, useState } from 'react';
import { SearchMode, useSearch } from './useSearch';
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
  searchResult: {
    [SearchMode.Perps]: {
      perpsData: PerpsSearchTableData[];
      isLoading: boolean;
      error: Error | null;
    };
    [SearchMode.Spots]: {
      spotsData: SearchSpotData[];
      isLoading: boolean;
      error: Error | null;
    };
    [SearchMode.Pools]: {
      poolsData: SearchPoolsData[];
      isLoading: boolean;
      error: Error | null;
    };
    [SearchMode.Vaults]: {
      vaultsData: VaultOrStakeSearchTableData[];
      isLoading: boolean;
      error: Error | null;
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
  searchResult: {
    [SearchMode.Perps]: {
      perpsData: [],
      isLoading: false,
      error: null,
    },
    [SearchMode.Spots]: {
      spotsData: [],
      isLoading: false,
      error: null,
    },
    [SearchMode.Pools]: {
      poolsData: [],
      isLoading: false,
      error: null,
    },
    [SearchMode.Vaults]: {
      vaultsData: [],
      isLoading: false,
      error: null,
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

  const { query, setQuery, mode, setMode, searchResult } = useSearch();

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
        searchResult,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
