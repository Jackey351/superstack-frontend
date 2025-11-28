import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';
import Countdown from 'react-countdown';

export const TWAPCountdownHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title?: string;
}> = ({ className, style, align = 'right', title }) => {
  const t = useTranslations();
  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {title ?? t('Running Time / Total')}
    </span>
  );
};

export const TWAPCountdownCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  minutes: number;
  timestamp: number;
  shouldCountdown: boolean;
}> = ({
  className,
  style,
  align = 'right',
  minutes,
  timestamp,
  shouldCountdown,
}) => {
  const totalHours = Math.floor(minutes / 60);
  const totalMinutes = minutes % 60;
  return (
    <span
      className={cn(
        'flex w-full min-w-[100px] items-center gap-1 text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap">
        {shouldCountdown && (
          <Countdown
            date={timestamp + minutes * 60 * 1000}
            renderer={({ formatted: { hours, minutes, seconds } }) => {
              return (
                <span className="font-sans text-sm text-slate-400">
                  {hours}:{minutes}:{seconds}
                </span>
              );
            }}
          />
        )}
        <span className="font-sans text-sm">
          {shouldCountdown ? ' / ' : ''}
          {totalHours > 0 ? `${totalHours} Hours ` : ''}
          {totalMinutes > 0 ? `${totalMinutes} Minutes` : ''}
        </span>
      </div>
    </span>
  );
};
