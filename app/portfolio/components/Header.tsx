import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn, truthy } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FC, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PortfolioTab, TimeRange } from '../types';
import { getTimeRangeLabel } from './Performance/utils';
import { useActiveWallet } from '@/context/wallet';

export const TimeRangeOptions: {
  label: string;
  value: TimeRange;
}[] = [
  { label: getTimeRangeLabel(TimeRange.H1), value: TimeRange.H1 },
  { label: getTimeRangeLabel(TimeRange.H4), value: TimeRange.H4 },
  { label: getTimeRangeLabel(TimeRange.D1), value: TimeRange.D1 },
  { label: getTimeRangeLabel(TimeRange.D7), value: TimeRange.D7 },
  { label: getTimeRangeLabel(TimeRange.M1), value: TimeRange.M1 },
  { label: getTimeRangeLabel(TimeRange.Y1), value: TimeRange.Y1 },
  { label: getTimeRangeLabel(TimeRange.ALL), value: TimeRange.ALL },
];

const isValidTab = (tab: string | null): tab is PortfolioTab => {
  return tab === 'spot' || tab === 'perps' || tab === 'vaults';
};

const Header: FC<{
  type: PortfolioTab;
  setType: (type: PortfolioTab) => void;
  activeTimeframe: TimeRange;
  setActiveTimeframe: (timeframe: TimeRange) => void;
}> = ({ type, setType, activeTimeframe, setActiveTimeframe }) => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const searchParams = useSearchParams();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (!tabParam) {
      const stored = localStorage.getItem('portfolio-type');
      if (stored === 'spot' || stored === 'perps' || stored === 'vaults') {
        setType(stored as PortfolioTab);
      }
    } else if (isValidTab(tabParam) && tabParam !== type) {
      localStorage.setItem('portfolio-type', tabParam);
      setType(tabParam);
    }
  }, [searchParams, setType, type]);

  const timeRangeOptions = useMemo(() => {
    return TimeRangeOptions;
  }, []);

  return (
    <div className="flex w-full items-center justify-start gap-4">
      <div className="flex items-center gap-5">
        {[
          !wallet?.isHyperliquidVaultEthereumAddress && {
            key: 'spot',
            label: t('spot_crypto'),
          },
          {
            key: 'perps',
            label: t('Perps'),
          },
          !!wallet?.isHyperliquidMainEthereumAddress && {
            key: 'vaults',
            label: t('Vaults'),
          },
        ]
          .filter(truthy)
          .map((item) => (
            <Link
              prefetch
              key={item.key}
              className={cn(
                'cursor-pointer rounded-md text-2xl',
                type === item.key
                  ? 'text-slate-50'
                  : 'text-slate-500 transition-colors duration-200 hover:text-slate-50',
              )}
              href={`/portfolio?tab=${item.key as PortfolioTab}`}
            >
              {item.label}
            </Link>
          ))}
      </div>
      <div className="ml-auto hidden items-center gap-1 md:flex">
        {Object.values(timeRangeOptions).map((option) => (
          <button
            key={option.value}
            className={cn(
              'border-md relative h-7 cursor-pointer rounded-lg px-2.5 py-0 text-sm font-medium',
              activeTimeframe === option.value
                ? 'border-transparent bg-transparent text-slate-50'
                : 'hover:bg-white-100 border-transparent bg-transparent text-slate-500 transition-colors duration-200 ease-out',
            )}
            onClick={() => setActiveTimeframe(option.value)}
          >
            {activeTimeframe === option.value && (
              <motion.div
                layoutId="timeframe-button-background"
                className="bg-white-300 border-white-100 absolute inset-[-1px] rounded-lg border"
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
            <span className="relative z-10">{option.label}</span>
          </button>
        ))}
      </div>
      <div className="ml-auto block md:hidden">
        <Select
          onValueChange={(value) => setActiveTimeframe(value as TimeRange)}
          value={activeTimeframe}
        >
          <SelectTrigger className="bg-white-300! border-white-200 h-8! rounded-lg py-0 focus-visible:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeRangeOptions.map((i) => (
              <SelectItem key={i.label} value={i.label}>
                {i.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default Header;
