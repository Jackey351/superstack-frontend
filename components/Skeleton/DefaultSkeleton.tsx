import { cn } from '@/lib/utils';
import { FC } from 'react';

export const DefaultSkeleton: FC<{
  className?: string;
  innerClassName?: string;
  loading?: boolean;
}> = ({ className, innerClassName, loading = true }) => {
  return (
    <div className={cn('flex h-4 opacity-10', className)}>
      <div
        className={cn(
          loading && 'animate-shimmer',
          'h-full w-[100px] rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
          innerClassName,
        )}
      />
    </div>
  );
};
