import { WatchlistContext } from '@/context/watchlist';
import { useContext } from 'react';

export function useWatchlist() {
  const watchliist = useContext(WatchlistContext);

  return watchliist;
}
