import { cn, formatUSDValue } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { Account } from '@/api/crossMargin';
import { getMarginStatus, MarginStatus } from '../utils';
import { useCrossMargin } from '@/context/crossMargin';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import Tooltip from '@/components/Tooltip';
import { MarginStatusIcon } from '@/components/Footer/CrossMarginStatus';
import { useQueryAssetsByIds } from '../hooks/useQueryAssetsByIds';
import { useActiveWallet } from '@/context/wallet';

const MarginBadge = ({ status }: { status: MarginStatus }) => {
  const t = useTranslations();
  if (!status) return null;

  const config = {
    safe: {
      label: t('Safe'),
      className: 'bg-green-500/10 text-green-500 border-green-500/4 border',
    },
    warning: {
      label: t('Warning'),
      className: 'bg-[#FFBF00]/10 text-[#FFBF00] border-[#FFBF00]/4 border',
    },
    'at-risk': {
      label: t('At Risk'),
      className: 'bg-red-500/10 text-red-500 border-red-500/4 border',
    },
  };

  const { label, className } = config[status];

  return (
    <Tooltip
      trigger={
        <span
          className={cn(
            'flex h-6 items-center justify-center rounded-lg px-2 text-xs',
            className,
          )}
        >
          {label}
        </span>
      }
      side="top"
      contentClassName="max-w-[240px] p-3 rounded-xl"
    >
      <div className="flex flex-col gap-2 text-xs">
        <span>{t('margin_level_tooltip')}</span>
        <div className="bg-white-100 h-px" />
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <MarginStatusIcon status="safe" className="w-4" />
              <span className="text-slate-50">{t('Safe')}</span>
            </div>
            <span className="text-slate-50">{'>'} 1.20</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <MarginStatusIcon status="warning" className="w-4" />
              <span className="text-slate-50">{t('Warning')}</span>
            </div>
            <span className="text-slate-50">1.10 – 1.20</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <MarginStatusIcon status="at-risk" className="w-4" />
              <span className="text-slate-50">{t('At Risk')}</span>
            </div>
            <span className="text-slate-50">1.00 – 1.10</span>
          </div>
        </div>
      </div>
    </Tooltip>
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
  const { wallet } = useActiveWallet();
  const t = useTranslations();

  const { data: assetsData, isLoading: isLoadingAssets } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
  });

  const totalCollateralValue = formatUSDValue(
    assetsData?.assets?.[0]?.collaterals?.reduce(
      (sum, collateral) => sum + (collateral.value ?? 0),
      0,
    ) ?? 0,
  );
  const availableToBorrow = formatUsdc(borrowQuote?.max_borrowable_amount);
  const outstandingBorrow = formatUsdc(account?.outstanding_borrow);
  const marginLevel = formatNumber(account?.margin_level);

  const isLoadingCollateral = isLoading || isLoadingAssets;

  const statItems = [
    {
      label: t('Total Collateral Value'),
      renderValue: () =>
        isLoadingCollateral ? (
          <DefaultSkeleton className="h-6" />
        ) : (
          <div
            className={cn(
              'text-xl',
              totalCollateralValue === '0.00 USDC' && 'text-slate-500',
            )}
          >
            {totalCollateralValue}
          </div>
        ),
    },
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
