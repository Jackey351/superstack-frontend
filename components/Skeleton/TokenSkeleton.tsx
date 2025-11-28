import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export const TokenSkeleton: FC<{ className?: string; loading?: boolean }> = ({
  className,
  loading = true,
}) => {
  return (
    <div
      className={cn(
        'flex min-w-[150px] flex-[0_1_auto] items-center gap-2 opacity-10',
        className,
      )}
    >
      <div
        className={cn(
          loading && 'animate-shimmer',
          'h-4 w-full rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
        )}
      />
    </div>
  );
};
