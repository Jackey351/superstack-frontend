import { FC } from 'react';
import { cn } from '@/lib/utils';

export const MarketSkeleton: FC<{
  className?: string;
  loading?: boolean;
  avatarClassName?: string;
  rightContainerClassName?: string;
  firstRowClassName?: string;
  secondRowClassName?: string;
  isSecondRowHidden?: boolean;
}> = ({
  className,
  loading = true,
  avatarClassName,
  rightContainerClassName,
  firstRowClassName,
  secondRowClassName,
  isSecondRowHidden = false,
}) => {
  return (
    <div
      className={cn(
        'flex h-full w-full items-center gap-2 opacity-15',
        className,
      )}
    >
      <div
        className={cn(
          loading && 'animate-shimmer',
          'aspect-square h-full flex-shrink-0 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
          avatarClassName,
        )}
      />
      <div
        className={cn(
          'flex h-full w-full flex-col gap-1',
          rightContainerClassName,
        )}
      >
        <div
          className={cn(
            loading && 'animate-shimmer',
            'h-1/2 w-full rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
            firstRowClassName,
          )}
        />
        {!isSecondRowHidden && (
          <div
            className={cn(
              loading && 'animate-shimmer',
              'h-1/2 w-1/2 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]',
              secondRowClassName,
            )}
          />
        )}
      </div>
    </div>
  );
};
