import {
  requestUpdateWatchList,
  WatchListPerps,
  WatchListPool,
  WatchListToken,
} from '@/api/watchList';
import { createContext, FC, useMemo } from 'react';
import { useWatchlist } from './useWatchlist';

export const WatchlistContext = createContext<{
  tokenWatchlist: WatchListToken[];
  poolWatchlist: WatchListPool[];
  perpsWatchlist: WatchListPerps[];
  updateWatchlist: (
    params: Omit<
      Parameters<typeof requestUpdateWatchList>[0],
      'wallet_address' | 'account_type'
    > & {
      name: string;
      displaySymbol?: string;
      symbol?: string;
      imageUrl?: string;
      chain?: string;
    },
  ) => void;
}>({
  tokenWatchlist: [],
  poolWatchlist: [],
  perpsWatchlist: [],
  updateWatchlist: () => {},
});

export const WatchlistProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { tokenWatchlist, poolWatchlist, perpsWatchlist, updateWatchlist } =
    useWatchlist();

  const values = useMemo(() => {
    return {
      tokenWatchlist,
      poolWatchlist,
      perpsWatchlist,
      updateWatchlist,
    };
  }, [tokenWatchlist, poolWatchlist, perpsWatchlist, updateWatchlist]);
  return (
    <WatchlistContext.Provider value={values}>
      {children}
    </WatchlistContext.Provider>
  );
};
