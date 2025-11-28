import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { useCallback, useMemo, useState } from 'react';

export function usePoolSelectData(setIsOpen: (isOpen: boolean) => void) {
  const { spotMetaData } = useSpotMetaData();
  const [sortBy, setSortBy] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  }>({
    key: 'liquidityUsd',
    direction: 'desc',
  });

  const data = useMemo(() => {
    return [
      {
        ...(spotMetaData?.pools ?? [])[0],
        isDefault: false,
      },
    ];
  }, [spotMetaData]);

  // const data = useMemo(() => {
  //   const fullPools = (spotMetaData?.pools ?? [])
  //     .sort((a, b) => {
  //       const aValue = a[sortBy.key as keyof PoolData];
  //       const bValue = b[sortBy.key as keyof PoolData];
  //       if (typeof aValue === 'number' && typeof bValue === 'number') {
  //         return sortBy.direction === 'desc'
  //           ? bValue - aValue
  //           : aValue - bValue;
  //       }
  //       return sortBy.direction === 'desc'
  //         ? b.liquidityUsd - a.liquidityUsd
  //         : a.liquidityUsd - b.liquidityUsd;
  //     })
  //     .map((pool) => ({
  //       ...pool,
  //       isDefault: false,
  //     }));
  //   const defaultPool = fullPools.find(
  //     (_pool, index) => index === spotMetaData?.defaultPoolIndex,
  //   );
  //   if (defaultPool) {
  //     fullPools.unshift({
  //       ...defaultPool,
  //       isDefault: true,
  //     });
  //   }
  //   return fullPools;
  // }, [spotMetaData, sortBy]);

  const handleRowClick = useCallback(
    () => () => {
      // handleSelectPool(row?.isDefault ? '' : (row?.address ?? ''));
      setIsOpen(false);
    },
    [setIsOpen],
  );

  return {
    data,
    handleRowClick,
    sortBy,
    setSortBy,
  };
}
