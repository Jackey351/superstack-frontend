import { useContext } from 'react';
import { SearchContext } from '.';

export const useSearchHistory = () => {
  const { history, setHistory, clearHistory, addHistory } =
    useContext(SearchContext);

  return { history, setHistory, clearHistory, addHistory };
};
