'use client';

import { cn } from '@/lib/utils';
import { hyperliquidService } from '@/services/hyperliquid';
import { UTCTimestamp } from 'lightweight-charts';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PriceChart,
  PriceChartData,
  PriceChartType,
} from '../../components/Charts';

const TIME_PERIODS = [
  { label: '1h', hours: 1, interval: '1m' as const },
  { label: '4h', hours: 4, interval: '5m' as const },
  { label: '1d', hours: 24, interval: '15m' as const },
  { label: '7d', hours: 24 * 7, interval: '1h' as const },
  { label: '1mo', hours: 24 * 30, interval: '4h' as const },
  { label: '1y', hours: 24 * 365, interval: '1d' as const },
  { label: 'All', hours: 24 * 365 * 2, interval: '1d' as const },
];

export default function BasicPerpsPage() {
  const params = useParams<{ tokenId: string }>();
  const tokenId = decodeURIComponent(params.tokenId);

  const [selectedPeriod, setSelectedPeriod] = useState('1d');
  const [data, setData] = useState<PriceChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const period =
    TIME_PERIODS.find((p) => p.label === selectedPeriod) ?? TIME_PERIODS[2];

  const fetchPriceData = useCallback(async () => {
    if (!tokenId) return;

    setIsLoading(true);
    try {
      const now = Date.now();
      const startTime = now - period.hours * 60 * 60 * 1000;

      const bars = await hyperliquidService.tradingView.getBars(
        tokenId,
        period.interval,
        startTime,
        now,
        true,
      );

      const chartData: PriceChartData[] = bars.map((bar) => ({
        time: (bar.time / 1000) as UTCTimestamp,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        close: bar.close,
        value: bar.close,
      }));

      setData(chartData);
    } catch (error) {
      console.error('Failed to fetch price data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [period, tokenId]);

  useEffect(() => {
    fetchPriceData();
  }, [fetchPriceData]);

  const priceChange = useMemo(() => {
    if (data.length < 2) return 0;
    const first = data[0].close;
    const last = data[data.length - 1].close;
    return ((last - first) / first) * 100;
  }, [data]);

  return (
    <div className="flex h-screen">
      {/* Main Content */}
      <div className="flex flex-1 flex-col gap-4 p-4">
        {/* Chart Card */}
        <div className="border-white-200 bg-card-gradient flex-1 rounded-xl border p-4">
          {/* Token + TimeSelector */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">+</span>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-xs font-bold text-slate-50">
                {tokenId.charAt(0)}
              </div>
              <span className="font-medium text-slate-50">{tokenId}</span>
            </div>

            <div className="flex gap-1">
              {TIME_PERIODS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setSelectedPeriod(p.label)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm transition-colors',
                    selectedPeriod === p.label
                      ? 'bg-white-200 text-slate-50'
                      : 'text-slate-500 hover:text-slate-300',
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="h-[300px]">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-blue-500" />
              </div>
            ) : data.length > 0 ? (
              <PriceChart
                type={PriceChartType.LINE}
                height={300}
                data={data}
                pricePercentChange={priceChange}
                overrideColor="hsl(210, 100%, 50%)"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-500">
                No data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar Placeholder */}
      <div className="w-[320px] p-4 pl-0">
        <div className="h-full rounded-xl border border-white/5 bg-white/5" />
      </div>
    </div>
  );
}
