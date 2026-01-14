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

  const handleRowClick = useCallback(
    () => () => {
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
