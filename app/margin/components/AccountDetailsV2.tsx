import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

// const SafeBadge = () => {
//   return (
//     <span
//       className={cn(
//         'flex h-4 items-center justify-center rounded-md px-1.5 text-xs leading-[10px] md:h-5',
//         'border border-green-500/4 bg-green-500/10 text-green-500',
//       )}
//     >
//       Safe
//     </span>
//   );
// };

export const AccountDetailsV2 = () => {
  const t = useTranslations();
  const statItems = [
    {
      label: t('Available to Borrow'),
      renderValue: () => <div className="text-xl">20,442.91 USDC</div>,
    },
    {
      label: t('Outstanding Borrow'),
      renderValue: () => (
        <div className="text-xl text-slate-500">0.00 USDC</div>
      ),
    },
    {
      label: t('Margin Level'),
      renderValue: () => (
        <div className="flex items-center gap-2">
          <div className="text-xl text-slate-500">0.00 USDC</div>
          {/* <SafeBadge /> */}
        </div>
      ),
    },
    {
      label: t('Interest Paid'),
      renderValue: () => (
        <div className="text-xl text-slate-500">0.00 USDC</div>
      ),
    },
  ];

  return (
    <div className="mt-6">
      <h2 className="mb-3 text-lg">{t('Account Details')}</h2>
      <div className="flex flex-wrap gap-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className={cn(
              'flex flex-col gap-1 px-4 py-3',
              'border-white-100 bg-card-gradient rounded-xl border',
              'w-full md:flex-1',
            )}
          >
            <span className="text-sm text-slate-500">{item.label}</span>
            {item.renderValue()}
          </div>
        ))}
      </div>
    </div>
  );
};
