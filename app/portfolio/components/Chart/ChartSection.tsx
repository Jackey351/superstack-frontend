import { PerpsPortfolioStats, SpotPortfolioStats } from '@/api/portfolio';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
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
        <div className="flex gap-1">
          {Object.values(ChartTab).map((tab) => (
            <button
              key={tab}
              className={cn(
                'relative flex h-7 cursor-pointer items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors duration-200',
                tabType === tab
                  ? 'text-slate-50'
                  : 'text-slate-500 hover:text-slate-50',
              )}
              onClick={() => setTabType(tab as ChartTab)}
            >
              {tabType === tab && (
                <motion.div
                  layoutId="portfolio-chart-tab-button-background"
                  className="bg-white-200 border-white-100 absolute inset-[-1px] rounded-md border"
                  initial={false}
                  style={{
                    originY: '0px',
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                  }}
                />
              )}
              <span className="relative z-10">{t(tab)}</span>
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
