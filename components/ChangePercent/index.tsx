import { cn } from '@/lib/utils';
import React, { FC } from 'react';

const ChangePercent: FC<{ percent: number; className?: string }> = ({
  percent,
  className,
}) => {
  return (
    <span
      className={cn(
        'text-xs',
        percent > 0 ? 'text-green-400' : 'text-red-400',
        className,
      )}
    >
      {percent >= 0 ? '+' : '-'}
      {percent}%
    </span>
  );
};

export default ChangePercent;
