import { linesVisibleAtom } from '@/components/TradingView/TVChart/setups/subscribeToLineChange';
import { Button } from '@/components/ui/button';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/utils';
import { useAtom } from 'jotai';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LiquidationHeatMapToolBar } from './LiquidationHeatMapToolBar';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

const Container: FC<{
  priceChart: React.ReactNode;
  depthChart: React.ReactNode;
  liquidationChart?: React.ReactNode;
  liquidationHeatMap?: React.ReactNode;
  showHeader?: boolean;
}> = ({
  priceChart,
  liquidationChart,
  depthChart,
  liquidationHeatMap,
  showHeader = true,
}) => {
  const { tokenId } = useParsePerpsId();
  const [linesVisible, setLinesVisible] = useAtom(linesVisibleAtom);
  const t = useTranslations();
  const [currentTab, setCurrentTab] = useState<
    'price_chart' | 'liquidation_chart' | 'depth_chart' | 'liquidation_heat_map'
  >('price_chart');
  const [mountedTabs, setMountedTabs] = useState<
    Partial<
      Record<
        | 'price_chart'
        | 'liquidation_chart'
        | 'depth_chart'
        | 'liquidation_heat_map',
        boolean
      >
    >
  >({ price_chart: true });
  const mounted = useMounted();
  const tabs = useMemo(() => {
    return [
      {
        key: 'price_chart',
        label: t('price_chart'),
      },
      { key: 'depth_chart', label: t('depth_chart') },
      liquidationHeatMap &&
        !tokenId.startsWith('xyz') && {
          key: 'liquidation_heat_map',
          label: t('liquidation_heat_map'),
        },
      liquidationChart && {
        key: 'liquidation_chart',
        label: t('liquidation_chart'),
      },
    ].filter(Boolean) as {
      key:
        | 'price_chart'
        | 'liquidation_chart'
        | 'depth_chart'
        | 'liquidation_heat_map';
      label: string;
    }[];
  }, [liquidationChart, liquidationHeatMap, tokenId, t]);
  useEffect(() => {
    if (!mounted) return;
    setMountedTabs((prev) =>
      prev?.[currentTab]
        ? prev
        : {
            ...prev,
            [currentTab]: true,
          },
    );
  }, [currentTab, mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="border-white-200 flex h-full w-full flex-col overflow-hidden rounded-xl border bg-[hsl(230,15%,8%)]">
      {showHeader && (
        <div className="flex w-full flex-[0_0_36px] items-center justify-between overflow-hidden">
          <div className="relative flex flex-1 items-center overflow-x-auto px-3">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`relative h-9 cursor-pointer px-3 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
                  currentTab === tab.key ? 'text-slate-50' : 'text-slate-400'
                }`}
                onClick={() => setCurrentTab(tab.key)}
              >
                {tab.label}
                {currentTab === tab.key && (
                  <motion.div
                    className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
                    layoutId="activeChartTabLine"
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
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end pr-3">
            {currentTab === 'price_chart' && (
              <Button
                variant="grayText"
                onClick={() => setLinesVisible((prev) => !prev)}
              >
                <span>{linesVisible ? t('Hide Lines') : t('Show Lines')}</span>
                <Eye className={cn(linesVisible && 'hidden')} />
                <EyeOff className={cn(!linesVisible && 'hidden')} />
              </Button>
            )}
          </div>
          <div className="flex items-center justify-end pr-3">
            {currentTab === 'liquidation_heat_map' && (
              <LiquidationHeatMapToolBar />
            )}
          </div>
        </div>
      )}
      <div className="relative h-full w-full">
        {mountedTabs.price_chart && currentTab === 'price_chart' && (
          <div
            className={cn(
              'absolute inset-0',
              // currentTab !== 'price_chart' && 'invisible',
            )}
          >
            {priceChart}
          </div>
        )}
        {liquidationChart &&
          mountedTabs.liquidation_chart &&
          currentTab === 'liquidation_chart' && (
            <div
              className={cn(
                'absolute inset-0',
                // currentTab !== 'liquidation_chart' && 'invisible',
              )}
            >
              {liquidationChart}
            </div>
          )}
        {currentTab === 'depth_chart' && (
          <div
            className={cn(
              'absolute inset-0',
              // currentTab !== 'depth_chart' && 'invisible',
            )}
          >
            {depthChart}
          </div>
        )}

        {liquidationHeatMap &&
          mountedTabs.liquidation_heat_map &&
          currentTab === 'liquidation_heat_map' && (
            <div
              className={cn(
                'absolute inset-0',
                // currentTab !== 'liquidation_heat_map' && 'invisible',
              )}
            >
              {liquidationHeatMap}
            </div>
          )}
      </div>
    </div>
  );
};

export default Container;
