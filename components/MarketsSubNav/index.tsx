'use client';

import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const MARKET_TABS = [
  { name: 'Crypto', href: '/markets/crypto', disabled: false },
  { name: 'Stocks', href: '/markets/stocks', disabled: false },
  { name: 'Commodities', href: '/markets/commodities', disabled: false },
  { name: 'Forex', href: '/markets/forex', disabled: false },
  { name: 'Prediction', href: '#', disabled: true, tooltip: 'Coming Soon' },
];

export default function MarketsSubNav() {
  const pathname = usePathname();
  const t = useTranslations();

  return (
    <div className="hide-scrollbar w-full overflow-x-auto bg-[hsl(220,45%,5%)] px-4 md:flex md:justify-center md:overflow-x-visible md:px-6">
      <div className="flex w-max max-w-[1500px] items-center gap-5 text-2xl md:w-full">
        <TooltipProvider delayDuration={0}>
          {MARKET_TABS.map((tab) => {
            const isActive = pathname === tab.href;

            if (tab.disabled) {
              return (
                <Tooltip key={tab.name}>
                  <TooltipTrigger asChild>
                    <span
                      className={cn(
                        'cursor-not-allowed py-4 opacity-50 transition-colors duration-200',
                        'text-slate-500',
                      )}
                    >
                      {t(tab.name)}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" align="center" sideOffset={-10}>
                    <p>{tab.tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'py-4 transition-colors duration-200',
                  isActive
                    ? 'text-slate-50'
                    : 'text-slate-500 hover:text-slate-50',
                )}
              >
                {t(tab.name)}
              </Link>
            );
          })}
        </TooltipProvider>
      </div>
    </div>
  );
}
