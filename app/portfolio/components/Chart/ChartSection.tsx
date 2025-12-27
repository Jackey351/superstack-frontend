import { PerpsPortfolioStats, SpotPortfolioStats } from '@/api/portfolio';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';
import { AccountValueChart } from './AccountValueChart';
import { PnLChart } from './PnLChart';
import { PortfolioTab } from '../../types';

export enum ChartTab {
  ACCOUNT = 'Account Value',
  PNL = 'PnL',
}

export const ChartSection: FC<{
  type: PortfolioTab;
  className?: string;
  loading: boolean;
  data?: PerpsPortfolioStats | SpotPortfolioStats;
  currentAccountValue?: number;
  withCurrentAccountValue?: boolean;
}> = ({
  className,
  loading,
  data,
  currentAccountValue,
  withCurrentAccountValue = true,
}) => {
  const t = useTranslations();
  const [tabType, setTabType] = useState<ChartTab>(ChartTab.ACCOUNT);

  return (
    <div className={cn('flex h-full w-full flex-col', className)}>
      <div className="flex flex-col gap-2 px-4 pt-4">
        <div className="flex gap-2">
          {Object.values(ChartTab).map((tab) => (
            <button
              key={tab}
              className={cn(
                'flex h-7 cursor-pointer items-center justify-center rounded-md px-2 text-sm transition-colors duration-200 hover:text-slate-50',
                tabType === tab
                  ? 'border-white-100 bg-white-300 border text-slate-50'
                  : 'hover:bg-white-100 border border-transparent text-slate-500',
              )}
              onClick={() => setTabType(tab as ChartTab)}
            >
              <span>{t(tab)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex w-full flex-1 items-center justify-center pb-2">
        {tabType === ChartTab.ACCOUNT && (
          <AccountValueChart
            currentAccountValue={currentAccountValue}
            loading={loading}
            data={data}
            withCurrentAccountValue={withCurrentAccountValue}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
        {tabType === ChartTab.PNL && (
          <PnLChart
            loading={loading}
            data={data}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
      </div>
    </div>
  );
};
