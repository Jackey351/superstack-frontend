import DisplayNumber from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

export const VaultSummary = ({
  equity,
  pnl,
  isLoading,
  className,
}: {
  equity?: string | number;
  pnl?: string | number;
  isLoading: boolean;
  className?: string;
}) => {
  const t = useTranslations();

  const stats = useMemo(() => {
    const stats = [
      {
        title: t('My Position'),
        value: equity,
        colored: false,
        showSign: false,
      },
      {
        title: t('Total PnL'),
        value: pnl,
        colored: true,
        showSign: true,
      },
    ];
    return stats;
  }, [equity, pnl, t]);

  return (
    <div className="flex flex-col gap-4 md:flex-row">
      {stats.map((item) => (
        <div
          key={item.title}
          className={cn(
            'flex flex-1 flex-col gap-1 px-4 py-3',
            className,
            'border-white-100 bg-card-gradient rounded-lg border',
          )}
        >
          <span className="text-sm text-slate-500">{item.title}</span>
          {isLoading ? (
            <DefaultSkeleton className="h-7" />
          ) : item.value !== undefined ? (
            <DisplayNumber
              amount={item.value}
              output="currency"
              prefix="$"
              className={cn('text-xl', {
                'text-slate-500': Number(item.value) === 0,
              })}
              colored={item.colored}
              showSign={item.showSign}
              noAbbreviationBelow={10000000000000000000}
            />
          ) : (
            <div className="text-slate-500">-</div>
          )}
        </div>
      ))}
    </div>
  );
};
