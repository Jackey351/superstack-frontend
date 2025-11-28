import DisplayNumber from '@/components/DisplayNumber';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const PerpsFundingHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
  const t = useTranslations();

  return (
    <Tooltip
      trigger={
        <div
          className={cn(
            'inline-flex w-full min-w-[100px]',
            align === 'left' ? 'justify-start' : 'justify-end',
            align === 'left' ? 'text-left' : 'text-right',
            'cursor-pointer underline decoration-dashed',
            className,
          )}
          style={style}
        >
          {t('Funding')}
        </div>
      }
    >
      {t('perps_funding_tooltip')}
    </Tooltip>
  );
};

export const PerpsFundingCell: FC<{
  align?: 'left' | 'right';
  allTime: string;
  sinceChange: string;
  sinceOpen: string;
  className?: string;
}> = ({ className, align = 'right', allTime, sinceChange, sinceOpen }) => {
  const t = useTranslations();

  return (
    <Tooltip
      trigger={
        <div>
          <DisplayNumber
            amount={-Number(sinceChange)}
            decimalsCount="all"
            prefix="$"
            colored
            showSign
            className={cn(
              'flex w-full min-w-[100px] items-center gap-1 text-right text-sm lg:text-xs',
              align === 'left' ? 'justify-start' : 'justify-end',
              className,
            )}
          />
        </div>
      }
    >
      <div className="flex flex-col gap-1">
        <div>
          <span>{t('All-time')}: </span>
          <DisplayNumber
            amount={-Number(allTime)}
            decimalsCount="all"
            prefix="$"
            colored
            showSign
            className={cn('text-right text-xs')}
          />
        </div>
        <div>
          <span>{t('Since change')}: </span>
          <DisplayNumber
            amount={-Number(sinceChange)}
            decimalsCount="all"
            prefix="$"
            colored
            showSign
            className={cn('text-right text-xs')}
          />
        </div>
        <div>
          <span>{t('Since open')}: </span>
          <DisplayNumber
            amount={-Number(sinceOpen)}
            decimalsCount="all"
            prefix="$"
            colored
            showSign
            className={cn('text-right text-xs')}
          />
        </div>
      </div>
    </Tooltip>
  );
};
