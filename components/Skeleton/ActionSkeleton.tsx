import { cn } from '@/lib/utils';
import { FC } from 'react';

export const ActionSkeleton: FC<{ loading?: boolean }> = ({
  loading = true,
}) => {
  return (
    <div className="flex min-w-[100px] items-center justify-end gap-2 opacity-15">
      <div
        className={cn(
          loading && 'animate-shimmer',
          'h-9 w-15 rounded-md bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
        )}
      />
    </div>
  );
};
