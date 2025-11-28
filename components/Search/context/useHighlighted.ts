import { SearchPoolsData, SearchSpotData } from '@/api/markets';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PerpsSearchTableData } from '../hooks/usePerpsSearchTableData';
import { useSearchContext } from './useSearchContext';
import { SearchMode } from './useSearch';
import { VaultOrStakeSearchTableData } from './useVaultOrStakeData';

export function useHighlighted({
  spotsData,
  perpsData,
  poolsData,
  vaultsData,
  mode,
}: {
  spotsData: SearchSpotData[];
  perpsData: PerpsSearchTableData[];
  poolsData: SearchPoolsData[];
  vaultsData: VaultOrStakeSearchTableData[];
  mode?: SearchMode;
}) {
  const router = useRouter();
  const { onClose } = useSearchContext();
  const dataRows = useMemo(() => {
    if (mode === SearchMode.Spots) {
      return spotsData.map((i) => ({ type: 'spot', data: i }));
    } else if (mode === SearchMode.Pools) {
      return poolsData.map((i) => ({ type: 'pools', data: i }));
    } else if (mode === SearchMode.Perps) {
      return perpsData.map((i) => ({ type: 'perps', data: i }));
    } else if (mode === SearchMode.Vaults) {
      return vaultsData.map((i) => ({ type: 'vaults', data: i }));
    } else {
      return [
        ...spotsData.map((i) => ({ type: 'spot', data: i })),
        ...poolsData.map((i) => ({ type: 'pools', data: i })),
        ...perpsData.map((i) => ({ type: 'perps', data: i })),
        ...vaultsData.map((i) => ({ type: 'vaults', data: i })),
      ];
    }
  }, [spotsData, perpsData, poolsData, vaultsData, mode]);
  const [innerHighlightedRowIndex, setInnerHighlightedRowIndex] =
    useState<number>(0);
  const [highlightedSource, setHighlightedSource] = useState<
    'hover' | 'keyboard'
  >('hover');

  const handleHoverOnRow = useCallback(
    (type: 'spot' | 'pools' | 'perps' | 'vaults') => (index: number) => {
      switch (type) {
        case 'spot':
          setInnerHighlightedRowIndex(index);
          break;
        case 'pools':
          setInnerHighlightedRowIndex(index);
          break;
        case 'perps':
          setInnerHighlightedRowIndex(index);
          break;
        case 'vaults':
          setInnerHighlightedRowIndex(index);
          break;
      }
      setHighlightedSource('hover');
    },
    [],
  );

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        const nextIndex = Math.min(
          dataRows.length - 1,
          (innerHighlightedRowIndex ?? 0) + 1,
        );
        setHighlightedSource('keyboard');
        setInnerHighlightedRowIndex(nextIndex);
      } else if (e.key === 'ArrowUp') {
        const nextIndex = Math.max(0, (innerHighlightedRowIndex ?? 0) - 1);
        setHighlightedSource('keyboard');
        setInnerHighlightedRowIndex(nextIndex);
      } else if (e.key === 'Enter') {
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
      }
    };
    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, [dataRows, innerHighlightedRowIndex, onClose, router]);

  return {
    highlightedRowIndex: (() => {
      const highlightedType = dataRows[innerHighlightedRowIndex]?.type;
      if (highlightedType === 'spot') {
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
        return innerHighlightedRowIndex;
      }
      if (
        highlightedType === 'vaults' &&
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
