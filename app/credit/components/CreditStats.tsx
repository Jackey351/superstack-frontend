import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { CrossMarginGeneralInfoResponse } from 'superstack-wallet-sdk';
import { useQueryCrossMarginGeneralInfo } from '../hooks/useQueryCrossMarginGeneralInfo';
import { useAtomValue } from 'jotai';
import { creditMaxBorrowAmountAtom } from '@/components/ActiveWallet/atoms';

export const CreditStats = ({
  data,
  isLoading,
}: {
  data: Awaited<ReturnType<typeof useQueryCrossMarginGeneralInfo>>['data'];
  isLoading: boolean;
}) => {
  const t = useTranslations();
  const maxToBorrow = useAtomValue(creditMaxBorrowAmountAtom);

  const statItems = [
    {
      label: t('Available to Borrow'),
      renderValue: () => (
        <div className="text-xl">
          {numbro(maxToBorrow ?? 0).format({
            mantissa: 2,
            output: 'currency',
            currencySymbol: '$',
            currencyPosition: 'prefix',
            thousandSeparated: true,
          })}
        </div>
      ),
    },
    {
      label: t('Hourly Interest Rate'),
      renderValue: (data: CrossMarginGeneralInfoResponse) => (
        <div className="text-xl">
          {numbro(
            data.borrowed_info.HypercorePerpsUSDC.interest_rate_hourly,
          ).format({
            mantissa: 12,
            trimMantissa: true,
            output: 'percent',
            thousandSeparated: true,
          })}
        </div>
      ),
    },
    {
      label: t('Annual Interest Rate'),
      renderValue: (data: CrossMarginGeneralInfoResponse) => (
        <div className="text-xl">
          {numbro(
            data.borrowed_info.HypercorePerpsUSDC.interest_rate_annual,
          ).format({
            mantissa: 3,
            output: 'percent',
            thousandSeparated: true,
          })}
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
            'border-white-100 bg-card-gradient rounded-lg border',
            'w-full md:w-[260px]',
          )}
        >
          <span className="text-sm text-slate-500">{item.label}</span>
          {isLoading || data === undefined ? (
            <DefaultSkeleton className="h-7" />
          ) : (
            item.renderValue(data)
          )}
        </div>
      ))}
    </div>
  );
};
