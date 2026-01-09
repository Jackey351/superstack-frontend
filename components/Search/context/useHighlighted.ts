import { SearchPoolsData, SearchSpotData } from '@/api/markets';
import { WatchListType } from '@/api/watchList';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PerpsSearchTableData } from '../hooks/usePerpsSearchTableData';
import { useSearchContext } from './useSearchContext';
import { SearchMode } from './useSearch';
import { VaultOrStakeSearchTableData } from './useVaultOrStakeData';
import { useActiveWallet } from '@/context/wallet';
import { WatchlistContext } from '@/context/watchlist';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '@/lib/keyboard-shortcuts';

// Tab order for left/right navigation
const getTabOrder = (hasVaults: boolean): SearchMode[] => {
  const tabs = [
    SearchMode.Crypto,
    SearchMode.Stocks,
    SearchMode.Commodities,
    SearchMode.Forex,
  ];
  if (hasVaults) tabs.push(SearchMode.Vaults);
  return tabs;
};

export function useHighlighted({
  spotsData,
  perpsData,
  poolsData,
  vaultsData,
  stocksData,
  commoditiesData,
  forexData,
  mode,
  isFilledState,
}: {
  spotsData: SearchSpotData[];
  perpsData: PerpsSearchTableData[];
  poolsData: SearchPoolsData[];
  vaultsData: VaultOrStakeSearchTableData[];
  stocksData?: PerpsSearchTableData[];
  commoditiesData?: PerpsSearchTableData[];
  forexData?: PerpsSearchTableData[];
  mode?: SearchMode;
  isFilledState?: boolean;
}) {
  const router = useRouter();
  const { onClose } = useSearchContext();
  const { updateWatchlist, tokenWatchlist, poolWatchlist, perpsWatchlist } =
    useContext(WatchlistContext);
  const { cryptoSubMode } = useSearchContext();
  const dataRows = useMemo(() => {
    // In filled state with Crypto mode, show spot first (0-4), then perps (5-9)
    if (mode === SearchMode.Crypto && isFilledState) {
      return [
        ...spotsData.map((i) => ({ type: 'spot' as const, data: i })),
        ...perpsData.map((i) => ({ type: 'perps' as const, data: i })),
      ];
    }
    if (mode === SearchMode.Crypto) {
      if (cryptoSubMode === 'spot') {
        return spotsData.map((i) => ({ type: 'spot', data: i }));
      } else {
        return perpsData.map((i) => ({ type: 'perps', data: i }));
      }
    } else if (mode === SearchMode.Stocks) {
      return (stocksData || []).map((i) => ({ type: 'stocks', data: i }));
    } else if (mode === SearchMode.Commodities) {
      return (commoditiesData || []).map((i) => ({
        type: 'commodities',
        data: i,
      }));
    } else if (mode === SearchMode.Forex) {
      return (forexData || []).map((i) => ({ type: 'forex', data: i }));
    } else if (mode === SearchMode.Pools) {
      return poolsData.map((i) => ({ type: 'pools', data: i }));
    } else if (mode === SearchMode.Vaults) {
      return vaultsData.map((i) => ({ type: 'vaults', data: i }));
    } else {
      return [
        ...spotsData.map((i) => ({ type: 'spot', data: i })),
        ...poolsData.map((i) => ({ type: 'pools', data: i })),
        ...perpsData.map((i) => ({ type: 'perps', data: i })),
        ...(stocksData || []).map((i) => ({ type: 'stocks', data: i })),
        ...(commoditiesData || []).map((i) => ({
          type: 'commodities',
          data: i,
        })),
        ...(forexData || []).map((i) => ({ type: 'forex', data: i })),
        ...vaultsData.map((i) => ({ type: 'vaults', data: i })),
      ];
    }
  }, [
    spotsData,
    perpsData,
    poolsData,
    vaultsData,
    stocksData,
    commoditiesData,
    forexData,
    mode,
    cryptoSubMode,
    isFilledState,
  ]);
  const [innerHighlightedRowIndex, setInnerHighlightedRowIndex] =
    useState<number>(0);
  const [highlightedSource, setHighlightedSource] = useState<
    'hover' | 'keyboard'
  >('hover');

  // Track keyboard navigation - ignore hover until mouse actually moves
  // Needed because virtualization recycles DOM elements, triggering onMouseEnter during scroll
  const isKeyboardNavRef = useRef(false);

  useEffect(() => {
    const onMouseMove = () => {
      isKeyboardNavRef.current = false;
    };
    document.addEventListener('mousemove', onMouseMove);
    return () => document.removeEventListener('mousemove', onMouseMove);
  }, []);

  const handleHoverOnRow = useCallback(
    (
      _type:
        | 'spot'
        | 'pools'
        | 'perps'
        | 'vaults'
        | 'stocks'
        | 'commodities'
        | 'forex',
    ) =>
      (index: number) => {
        if (isKeyboardNavRef.current) return;
        // In filled state, map section index to global index
        if (mode === SearchMode.Crypto && isFilledState) {
          if (_type === 'spot') {
            setInnerHighlightedRowIndex(index);
          } else if (_type === 'perps') {
            setInnerHighlightedRowIndex(spotsData.length + index);
          }
        } else {
          setInnerHighlightedRowIndex(index);
        }
        setHighlightedSource('hover');
      },
    [mode, isFilledState, spotsData.length],
  );

  const { wallet } = useActiveWallet();
  const { setMode } = useSearchContext();
  const hasVaults = !wallet || !!wallet?.isHyperliquidMainEthereumAddress;

  // Use refs for values that shouldn't trigger effect re-runs
  const modeRef = useRef(mode);
  const setModeRef = useRef(setMode);
  const hasVaultsRef = useRef(hasVaults);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    setModeRef.current = setMode;
  }, [setMode]);

  useEffect(() => {
    hasVaultsRef.current = hasVaults;
  }, [hasVaults]);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (matchesShortcut(e, KEYBOARD_SHORTCUTS.NAVIGATE_DOWN)) {
        e.preventDefault();
        isKeyboardNavRef.current = true;
        const nextIndex = Math.min(
          dataRows.length - 1,
          (innerHighlightedRowIndex ?? 0) + 1,
        );
        setHighlightedSource('keyboard');
        setInnerHighlightedRowIndex(nextIndex);
      } else if (matchesShortcut(e, KEYBOARD_SHORTCUTS.NAVIGATE_UP)) {
        e.preventDefault();
        isKeyboardNavRef.current = true;
        const nextIndex = Math.max(0, (innerHighlightedRowIndex ?? 0) - 1);
        setHighlightedSource('keyboard');
        setInnerHighlightedRowIndex(nextIndex);
      } else if (matchesShortcut(e, KEYBOARD_SHORTCUTS.SWITCH_TAB_LEFT)) {
        e.preventDefault();
        const tabOrder = getTabOrder(hasVaultsRef.current);
        const currentIndex = tabOrder.indexOf(
          modeRef.current ?? SearchMode.Crypto,
        );
        const prevIndex = Math.max(0, currentIndex - 1);
        setModeRef.current(tabOrder[prevIndex]);
        setInnerHighlightedRowIndex(0);
      } else if (matchesShortcut(e, KEYBOARD_SHORTCUTS.SWITCH_TAB_RIGHT)) {
        e.preventDefault();
        const tabOrder = getTabOrder(hasVaultsRef.current);
        const currentIndex = tabOrder.indexOf(
          modeRef.current ?? SearchMode.Crypto,
        );
        const nextIndex = Math.min(tabOrder.length - 1, currentIndex + 1);
        setModeRef.current(tabOrder[nextIndex]);
        setInnerHighlightedRowIndex(0);
      } else if (matchesShortcut(e, KEYBOARD_SHORTCUTS.SELECT)) {
        const row = dataRows[innerHighlightedRowIndex];
        if (row) {
          if (row.type === 'spot') {
            const data = row.data as SearchSpotData;
            router.push(
              data.chain === 'hypercore'
                ? `/hypercore/${data.pairName}`
                : `/spot/${data.tokenMint}`,
            );
          } else if (row.type === 'pools') {
            router.push(
              `/spot/${(row.data as SearchPoolsData).tokenMint}?pool=${(row.data as SearchPoolsData).address}`,
            );
          } else if (row.type === 'perps') {
            router.push(`/perps/${(row.data as PerpsSearchTableData).perpId}`);
          } else if (row.type === 'stocks') {
            router.push(`/perps/${(row.data as PerpsSearchTableData).perpId}`);
          } else if (row.type === 'commodities') {
            router.push(`/perps/${(row.data as PerpsSearchTableData).perpId}`);
          } else if (row.type === 'forex') {
            router.push(`/perps/${(row.data as PerpsSearchTableData).perpId}`);
          } else if (row.type === 'vaults') {
            const data = row.data as VaultOrStakeSearchTableData;
            if (data.type === 'vault') {
              router.push(`/vaults/${data.address}`);
            } else {
              router.push(`/staking?query=${data.address}`);
            }
          }
          onClose();
        }
      } else if (matchesShortcut(e, KEYBOARD_SHORTCUTS.WATCHLIST)) {
        e.preventDefault();
        const row = dataRows[innerHighlightedRowIndex];
        if (row) {
          if (row.type === 'spot') {
            const data = row.data as SearchSpotData;
            const isWatching = tokenWatchlist.find(
              (token) => token.address === data.tokenMint,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type:
                data.chain === 'hypercore'
                  ? WatchListType.HypercoreToken
                  : data.chain === 'hyperevm'
                    ? WatchListType.HyperevmToken
                    : WatchListType.SolanaToken,
              watch_id: data.tokenMint,
              name: data.name,
              symbol: data.symbol,
              imageUrl: data.imageUrl,
              chain: data.chain,
            });
          } else if (row.type === 'pools') {
            const data = row.data as SearchPoolsData;
            const isWatching = poolWatchlist.find(
              (pool) => pool.address === data.address,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type: WatchListType.SolanaPool,
              watch_id: data.address ?? '',
              name: data.name,
              symbol: data.symbol,
              imageUrl: data.imageUrl ?? undefined,
              chain: data.chain,
            });
          } else if (row.type === 'perps') {
            const data = row.data as PerpsSearchTableData;
            const isWatching = perpsWatchlist.find(
              (perps) => perps.coin === data.perpId,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type: WatchListType.HyperliquidPerps,
              watch_id: data.perpId,
              name: data.perpId,
              displaySymbol: data.displaySymbol,
            });
          } else if (row.type === 'stocks') {
            const data = row.data as PerpsSearchTableData;
            const isWatching = perpsWatchlist.find(
              (perps) => perps.coin === data.perpId,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type: WatchListType.HyperliquidPerps,
              watch_id: data.perpId,
              name: data.perpId,
              displaySymbol: data.displaySymbol,
            });
          } else if (row.type === 'commodities') {
            const data = row.data as PerpsSearchTableData;
            const isWatching = perpsWatchlist.find(
              (perps) => perps.coin === data.perpId,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type: WatchListType.HyperliquidPerps,
              watch_id: data.perpId,
              name: data.perpId,
              displaySymbol: data.displaySymbol,
            });
          } else if (row.type === 'forex') {
            const data = row.data as PerpsSearchTableData;
            const isWatching = perpsWatchlist.find(
              (perps) => perps.coin === data.perpId,
            );
            updateWatchlist({
              is_add: !isWatching,
              watch_type: WatchListType.HyperliquidPerps,
              watch_id: data.perpId,
              name: data.perpId,
              displaySymbol: data.displaySymbol,
            });
          }
        }
      }
    };
    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, [
    dataRows,
    innerHighlightedRowIndex,
    onClose,
    router,
    updateWatchlist,
    tokenWatchlist,
    poolWatchlist,
    perpsWatchlist,
  ]);

  return {
    highlightedRowIndex: (() => {
      const highlightedType = dataRows[innerHighlightedRowIndex]?.type;
      if (highlightedType === 'spot') {
        if (mode === SearchMode.Crypto && isFilledState) {
          // In filled state, return the index within the spot section (0-4)
          return innerHighlightedRowIndex;
        }
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'pools' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'perps' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        if (mode === SearchMode.Crypto && isFilledState) {
          // In filled state, return the index within the perps section (0-4)
          return innerHighlightedRowIndex - spotsData.length;
        }
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'vaults' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'stocks' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'commodities' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'forex' &&
        typeof innerHighlightedRowIndex === 'number'
      ) {
        return innerHighlightedRowIndex;
      }
      return undefined;
    })(),
    highlightedType: dataRows[innerHighlightedRowIndex]?.type ?? undefined,
    handleHoverOnRow,
    highlightedSource,
  };
}
