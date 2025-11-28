import DisplayNumber from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

export const UnrealizedPnLCell = ({
  id,
  entryPx,
  size,
  isLong,
  align,
  perpDetailList,
}: {
  id: string;
  entryPx: number;
  size: number;
  isLong: boolean;
  align?: 'left' | 'right';
  perpDetailList?: PerpData[];
}) => {
  // const { data: perpDetail } = useQueryPerpsData({
  //   enabled: false,
  //   select: (data) => data.find((d) => d.name === id),
  // });

  const unrealizedPnL = useMemo(() => {
    if (perpDetailList?.length === 0) return undefined;
    const perpDetail = perpDetailList?.find((d) => d.name === id);
    return isLong
      ? Number(perpDetail?.markPx ?? 0) * size - entryPx * size
      : entryPx * size - Number(perpDetail?.markPx ?? 0) * size;
  }, [perpDetailList, isLong, size, entryPx, id]);

  return unrealizedPnL === undefined ? (
    <DefaultSkeleton
      className={cn(
        `w-20`,
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
      )}
    />
  ) : (
    <DisplayNumber
      amount={unrealizedPnL}
      prefix="$"
      showSign
      colored
      className={cn(
        'inline-flex w-full min-w-[100px] items-center',
        'justify-end text-right',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
      )}
    />
  );
};
