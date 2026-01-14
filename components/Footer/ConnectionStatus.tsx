import React from 'react';
import { SignalHigh } from 'lucide-react';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '../ui/hover-card';
import { useTranslations } from 'next-intl';

const ConnectionStatus = () => {
  const t = useTranslations();

  return (
    <HoverCard openDelay={0} closeDelay={0}>
      <HoverCardTrigger asChild>
        <div className="flex items-center gap-1 select-none">
          <SignalHigh className="mb-0.5 size-4 text-[#36E28F]" />
          <div className="text-sm text-[#36E28F]">{t('Stable')}</div>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="bg-white-100-gradient border-white-200 relative left-[12px] w-[320px] border backdrop-blur-[50px]">
        <div className="flex flex-col gap-2 text-xs">
          {[
            {
              name: t('Frontend'),
              status: t('Operational'),
              uptime: '100.00%',
            },
            { name: t('Backend'), status: t('Operational'), uptime: '100.00%' },
            { name: t('API'), status: t('Operational'), uptime: '100.00%' },
          ].map((i) => (
            <div className="flex flex-col gap-1" key={i.name}>
              <div className="flex items-center justify-between gap-1">
                <div className="text-sm text-slate-50">{i.name}</div>
                <div className="text-brand-green">{i.status}</div>
              </div>
              <div className="flex w-full items-center">
                {Array.from({ length: 50 }).map((_, i) => (
                  <div
                    className="bg-brand-green h-6 flex-1"
                    key={i}
                    style={{ marginRight: '4px' }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-slate-500">
                <div>{t('90 days ago')}</div>
                <div>
                  {i.uptime} {t('uptime')}
                </div>
                <div>{t('Today')}</div>
              </div>
            </div>
          ))}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};

export default ConnectionStatus;
