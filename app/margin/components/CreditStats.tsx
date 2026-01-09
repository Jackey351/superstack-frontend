import { cn } from '@/lib/utils';
import { useQueryCrossMarginGeneralInfo } from '../hooks/useQueryCrossMarginGeneralInfo';
import { useTranslations } from 'next-intl';

export const CreditStats = ({
  data: _data,
  isLoading: _isLoading,
}: {
  data: Awaited<ReturnType<typeof useQueryCrossMarginGeneralInfo>>['data'];
  isLoading: boolean;
}) => {
  const t = useTranslations();
  const statItems = [
    {
      label: t('TVL'),
      renderValue: () => <div className="text-xl">0 USDC</div>,
    },
    {
      label: t('Borrow Interest (Hourly)'),
      renderValue: () => <div className="text-xl">0%</div>,
    },
    {
      label: t('Borrow Interest (Annualized)'),
      renderValue: () => <div className="text-xl">0%</div>,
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
            'w-full md:w-[260px]',
          )}
        >
          <span className="text-sm text-slate-500">{item.label}</span>
          {item.renderValue()}
        </div>
      ))}
    </div>
  );
};
