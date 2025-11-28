import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export const ChartSkeleton: FC<{ className?: string; loading?: boolean }> = ({
  className,
  loading = true,
}) => {
  return (
    <div
      className={cn(
        'flex h-full w-full items-end justify-start opacity-15',
        className,
      )}
    >
      <div
        className={cn(
          loading && 'animate-shimmer',
          'h-full w-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
        )}
        style={{
          clipPath: 'polygon(0% 100%,  100% 0%, 100% 100%)',
        }}
      />
    </div>
  );
};
