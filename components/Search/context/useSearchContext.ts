import { useContext } from 'react';
import { SearchContext } from '.';

export function useSearchContext() {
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
    onClose,
  } = useContext(SearchContext);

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
    searchResult,
    onClose,
  };
}
