import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { Account } from '@/api/crossMargin';
import { getMarginStatus, MarginStatus } from '../utils';
import { useCrossMargin } from '@/context/crossMargin';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';

const MarginBadge = ({ status }: { status: MarginStatus }) => {
  if (!status) return null;

  const config = {
    safe: {
      label: 'Safe',
      className: 'bg-[#00D304]/10 text-[#00D304]',
    },
    warning: {
      label: 'Warning',
      className: 'bg-[#D3CC00]/10 text-[#D3CC00]',
    },
    'at-risk': {
      label: 'At Risk',
      className: 'bg-[#D33800]/10 text-[#D33800]',
    },
  };

  const { label, className } = config[status];

  return (
    <span
      className={cn(
        'flex h-6 items-center justify-center rounded-[8px] px-2 text-xs',
        className,
      )}
    >
      {label}
    </span>
  );
};

const formatUsdc = (
  value: string | number | undefined,
  maxDecimals: number = 2,
) => {
  if (value === undefined) return '0.00 USDC';
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  return `${new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: maxDecimals }).format(numValue)} USDC`;
};

const formatNumber = (value: number | undefined) => {
  if (value === undefined) return '0.00';
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const AccountDetails = ({
  account,
  isLoading,
}: {
  account: Account | undefined;
  isLoading: boolean;
}) => {
  const { borrowQuote } = useCrossMargin();
  const t = useTranslations();
  const availableToBorrow = formatUsdc(borrowQuote?.max_borrowable_amount);
  const outstandingBorrow = formatUsdc(account?.outstanding_borrow);
  const marginLevel = formatNumber(account?.margin_level);
  const interestPaid = formatUsdc(account?.interest_paid, 6);

  const statItems = [
    {
      label: t('Available to Borrow'),
      renderValue: () =>
        isLoading ? (
          <DefaultSkeleton className="h-6" />
        ) : (
          <div
            className={cn(
              'text-xl',
              availableToBorrow === '0.00 USDC' && 'text-slate-500',
            )}
          >
            {availableToBorrow}
          </div>
        ),
    },
    {
      label: t('Outstanding Borrow'),
      renderValue: () =>
        isLoading ? (
          <DefaultSkeleton className="h-6" />
        ) : (
          <div
            className={cn(
              'text-xl',
              outstandingBorrow === '0.00 USDC' && 'text-slate-500',
            )}
          >
            {outstandingBorrow}
          </div>
        ),
    },
    {
      label: t('Margin Level'),
      renderValue: () =>
        isLoading ? (
          <DefaultSkeleton className="h-6" />
        ) : (
          <div className="flex items-center justify-between">
            <div
              className={cn(
                'text-xl',
                marginLevel === '0.00' && 'text-slate-500',
              )}
            >
              {marginLevel}
            </div>
            <MarginBadge status={getMarginStatus(account?.margin_level)} />
          </div>
        ),
    },
    {
      label: t('Interest Paid'),
      renderValue: () =>
        isLoading ? (
          <DefaultSkeleton className="h-6" />
        ) : (
          <div
            className={cn(
              'text-xl',
              Number(account?.interest_paid ?? 0) === 0 && 'text-slate-500',
            )}
          >
            {interestPaid}
          </div>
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
