import { cn } from '@/lib/utils';
import { useQueryCrossMarginGeneralInfo } from '../hooks/useQueryCrossMarginGeneralInfo';

export const MarginStatsV2 = ({
  data: _data,
  isLoading: _isLoading,
}: {
  data: Awaited<ReturnType<typeof useQueryCrossMarginGeneralInfo>>['data'];
  isLoading: boolean;
}) => {
  const statItems = [
    {
      label: 'TVL',
      renderValue: () => <div className="text-xl">43,928,112 USDC</div>,
    },
    {
      label: 'Borrow Interest (Hourly)',
      renderValue: () => <div className="text-xl">0.00056%</div>,
    },
    {
      label: 'Borrow Interest (Annualized)',
      renderValue: () => <div className="text-xl">4.906949%</div>,
    },
  ];

  return (
    <div className="mt-5 flex flex-wrap gap-4">
      {statItems.map((item) => (
        <div
          key={item.label}
          className={cn(
            'flex flex-col gap-1 px-4 py-3',
            'border-white-100 bg-card-gradient rounded-lg border',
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
