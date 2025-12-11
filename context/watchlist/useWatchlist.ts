import {
  fetchWatchList,
  requestUpdateWatchList,
  WatchListPerps,
  WatchListPool,
  WatchListToken,
  WatchListType,
} from '@/api/watchList';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { useActiveWallet } from '@/context/wallet';
import { getDisplaySymbolAndName } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export function useWatchlist() {
  const { wallet } = useActiveWallet();
  // const { connect } = useConnect();
  const { setIsOpen } = useWalletConnectContext();

  const [tokenWatchlist, setTokenWatchlist] = useState<WatchListToken[]>([]);
  const [poolWatchlist, setPoolWatchlist] = useState<WatchListPool[]>([]);
  const [perpsWatchlist, setPerpsWatchlist] = useState<Array<WatchListPerps>>(
    [],
  );
  const pendingRefreshTimer = useRef<NodeJS.Timeout | null>(null);

  const { data: watchlistRes, refetch: refetchWatchlist } = useQuery({
    queryKey: [
      'watchlist',
      {
        wallet_address: wallet?.isHyperliquidMainEthereumAddress
          ? (wallet?.solanaAddress ?? '')
          : (wallet?.ethereumAddress ?? ''),
        account_type: wallet?.isHyperliquidMainEthereumAddress
          ? 'main'
          : 'hyper',
      },
    ],
    enabled: !!wallet?.solanaAddress,
    queryFn: ({ queryKey: [, params] }) => fetchWatchList(params),
  });
  const watchlistResOutdatedRef = useRef(false);

  const updateWatchlist = useCallback(
    (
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
    ) => {
      if (!wallet?.solanaAddress) {
        setIsOpen(true);
        return;
      }
      if (pendingRefreshTimer.current) {
        clearTimeout(pendingRefreshTimer.current);
      }
      switch (params.watch_type) {
        case WatchListType.SolanaToken:
        case WatchListType.HypercoreToken:
        case WatchListType.HyperevmToken: {
          setTokenWatchlist((prev) => {
            const token = prev.find(
              (token) => token.address === params.watch_id,
            );
            if (token) {
              return prev.filter((token) => token.address !== params.watch_id);
            }
            return [
              ...prev,
              {
                address: params.watch_id,
                name: params.name || '',
                symbol: params.symbol || '',
                image_url: params.imageUrl || '',
                pair_name: '',
                add_time: 0,
                chain: params.chain || '',
                twitter: '',
                telegram: '',
                website: '',
                price: 0,
                price_change_24h: 0,
                volume_24h: 0,
                market_cap: 0,
                liquidity: 0,
                loading: true,
              },
            ];
          });
          break;
        }
        case WatchListType.SolanaPool: {
          setPoolWatchlist((prev) => {
            const pool = prev.find((pool) => pool.address === params.watch_id);
            if (pool) {
              return prev.filter((pool) => pool.address !== params.watch_id);
            }
            return [
              ...prev,
              {
                address: params.watch_id,
                token_mint: '',
                name: params.name || '',
                symbol: params.symbol || '',
                image_url: params.imageUrl || '',
                add_time: 0,
                chain: params.chain || '',
                base_symbol: '',
                dex: '',
                pool_type: '',
                price: 0,
                price_change_24h: 0,
                volume_24h: 0,
                market_cap: 0,
                liquidity: 0,
                loading: true,
              },
            ];
          });
          break;
        }
        case WatchListType.HyperliquidPerps: {
          setPerpsWatchlist((prev) => {
            const token = prev.find((perps) => perps.coin === params.watch_id);
            if (token) {
              return prev.filter((token) => token.coin !== params.watch_id);
            }
            return [
              ...prev,
              {
                coin: params.watch_id,
                add_time: 0,
              },
            ];
          });
          break;
        }
        default: {
          break;
        }
      }
      const displayName = params.displaySymbol || params.name;
      if (params.is_add) {
        toast.success(`${displayName} added to watchlist`);
      } else {
        toast.success(`${displayName} removed from watchlist`);
      }
      watchlistResOutdatedRef.current = true;
      const newParams: Parameters<typeof requestUpdateWatchList>[0] = {
        ...params,
        wallet_address: wallet?.isHyperliquidMainEthereumAddress
          ? (wallet?.solanaAddress ?? '')
          : (wallet?.ethereumAddress ?? ''),
        account_type: wallet?.isHyperliquidMainEthereumAddress
          ? 'main'
          : 'hyper',
      };
      requestUpdateWatchList(newParams);
      pendingRefreshTimer.current = setTimeout(() => {
        refetchWatchlist().then(() => {
          watchlistResOutdatedRef.current = false;
        });
      }, 5000);
    },
    [
      refetchWatchlist,
      setIsOpen,
      wallet?.solanaAddress,
      wallet?.ethereumAddress,
      wallet?.isHyperliquidMainEthereumAddress,
    ],
  );

  useEffect(() => {
    if (watchlistResOutdatedRef.current) {
      return;
    }
    setTokenWatchlist((prev) => {
      const newTokenWatchlist = (watchlistRes?.tokens ?? []).map((t) => {
        if (t.chain === 'hypercore') {
          const [symbol, name] = getDisplaySymbolAndName(
            t.symbol,
            t.name ?? '',
          );
          return {
            ...t,
            symbol,
            name,
          };
        }
        return t;
      });
      if (isEqual(prev, newTokenWatchlist)) {
        return prev;
      }
      return newTokenWatchlist;
    });
    setPoolWatchlist((prev) => {
      const newPoolWatchlist = watchlistRes?.pools ?? [];
      if (isEqual(prev, newPoolWatchlist)) {
        return prev;
      }
      return newPoolWatchlist;
    });
    setPerpsWatchlist((prev) => {
      const newPerpsWatchlist = (watchlistRes?.perps ?? []).map((p) => {
        // const newPerps = perpsMarketData.find((perps) => perps.name === p.coin);
        return {
          ...p!,
          add_time: 0,
        };
      });
      if (isEqual(prev, newPerpsWatchlist)) {
        return prev;
      }
      return newPerpsWatchlist;
    });
  }, [watchlistRes]);

  return {
    tokenWatchlist,
    poolWatchlist,
    perpsWatchlist,
    updateWatchlist,
  };
}
