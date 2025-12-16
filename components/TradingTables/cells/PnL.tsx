import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import React, { FC, useState } from 'react';
import ShareIcon from '@/public/share_pnl.svg';
import PNLShare from '@/components/PNLShare';
import { PerpShare, SpotShare } from '@/components/PNLShare/types';
import { useTranslations } from 'next-intl';

export const PnLHeader: FC<{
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
      {title ?? t('PnL')}
    </span>
  );
};

export const PnLCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  data: PerpShare | SpotShare;
  shareable?: boolean;
}> = ({ className, style, align = 'right', data, shareable = true }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn(
        'flex w-full min-w-[100px] flex-wrap items-center gap-1 text-right text-sm sm:flex-nowrap lg:text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      <div className="flex flex-wrap gap-0.5 sm:flex-nowrap">
        <DisplayNumber
          amount={data.pnlInUSD}
          prefix="$"
          className="inline-block text-right"
          colored
          showSign
          showLTSign
        />
        {data.pnlPercentage !== undefined &&
          (isFinite(data.pnlPercentage) ? (
            <DisplayNumber
              amount={data.pnlPercentage}
              prefix="("
              suffix="%)"
              colored
              className={cn('text-right', {
                'text-green-400': data.pnlPercentage > 0,
                'text-slate-500': data.pnlPercentage === 0,
                'text-red-400': data.pnlPercentage < 0,
              })}
              showSign
              showLTSign
            />
          ) : (
            <span className="text-green-400">(+∞%)</span>
          ))}
      </div>
      {shareable && (
        <ShareIcon
          className="size-5 flex-[0_0_20px] cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
        />
      )}
      {shareable && <PNLShare open={open} onOpenChange={setOpen} data={data} />}
    </div>
  );
};
