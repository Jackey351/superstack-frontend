import { useContext } from 'react';
import { SearchContext } from '.';

export function useSearchContext() {
  const { query, setQuery, mode, setMode, searchResult, onClose } =
    useContext(SearchContext);

  return {
    query,
    setQuery,
    mode,
    setMode,
    searchResult,
    onClose,
  };
}
