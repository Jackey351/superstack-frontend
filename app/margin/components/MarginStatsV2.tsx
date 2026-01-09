import { cn } from '@/lib/utils';
import { useQueryCrossMarginGeneralInfo } from '../hooks/useQueryCrossMarginGeneralInfo';
import { useTranslations } from 'next-intl';
import { Skeleton } from '@/components/ui/skeleton';

export const MarginStatsV2 = ({
  data,
  isLoading,
}: {
  data: Awaited<ReturnType<typeof useQueryCrossMarginGeneralInfo>>['data'];
  isLoading: boolean;
}) => {
  const t = useTranslations();

  const formatPercent = (value: number | undefined) => {
    if (value === undefined) return '-';
    return new Intl.NumberFormat(undefined, {
      style: 'percent',
      maximumFractionDigits: 6,
    }).format(value);
  };

  const statItems = [
    {
      label: t('Borrow Interest (Hourly)'),
      renderValue: () =>
        isLoading ? (
          <Skeleton className="h-7 w-24" />
        ) : (
          <div className="text-xl">
            {formatPercent(data?.interest_rate_hourly)}
          </div>
        ),
    },
    {
      label: t('Borrow Interest (Annualized)'),
      renderValue: () =>
        isLoading ? (
          <Skeleton className="h-7 w-24" />
        ) : (
          <div className="text-xl">
            {formatPercent(data?.interest_rate_annual)}
          </div>
        ),
    },
  ];

  return (
    <div className="mt-5 flex flex-wrap gap-4">
      {statItems.map((item) => (
        <div
          key={item.label}
          className={cn(
            'flex flex-col gap-1 px-4 py-3',
            'border-white-100 bg-card-gradient rounded-xl border',
            'w-full md:w-[calc(25%-12px)]',
          )}
        >
          <span className="text-sm text-slate-500">{item.label}</span>
          {item.renderValue()}
        </div>
      ))}
    </div>
  );
};
