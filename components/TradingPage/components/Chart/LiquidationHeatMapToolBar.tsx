import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { atom, useAtom } from 'jotai';
import { formatNumber } from '@/components/DisplayNumber';

export type CoinglassHeatmapTimeRange =
  | '12h'
  | '24h'
  | '3d'
  | '7d'
  | '30d'
  | '90d'
  | '180d'
  | '1y';
export const thresholdAtom = atom([1]);
export const thresholdValueAtom = atom<number>();
export const timeRangeAtom = atom<CoinglassHeatmapTimeRange>('24h');

const timeRangeOptions: Array<CoinglassHeatmapTimeRange> = [
  '12h',
  '24h',
  '3d',
  '7d',
  '30d',
  '90d',
  '180d',
  '1y',
];

export const LiquidationHeatMapToolBar = () => {
  const [threshold, setThreshold] = useAtom(thresholdAtom);
  const [thresholdValue] = useAtom(thresholdValueAtom);
  const [timeRange, setTimeRange] = useAtom(timeRangeAtom);

  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="relative flex w-60 items-center gap-2">
        <span className="text-xs font-medium text-slate-50">$0</span>
        <Slider
          value={threshold}
          onValueChange={setThreshold}
          min={0}
          max={1}
          step={0.01}
          className={cn(
            'h-3 w-[150px]',
            "[&_span[data-slot='slider-track']]:h-3 [&_span[data-slot='slider-track']]:bg-white/5",
            "[&_span[data-slot='slider-range']]:h-3 [&_span[data-slot='slider-range']]:bg-[#0092FF80]",
            "[&_span[data-slot='slider-thumb']]:size-3 [&_span[data-slot='slider-thumb']]:bg-[#0092FF]",
          )}
        />
        <span className="text-xs font-medium text-slate-50">
          ${thresholdValue ? formatNumber({ amount: thresholdValue }) : 0}
        </span>
      </div>
      <div className="w-18">
        <Select
          onValueChange={(value) => {
            if (value) {
              setTimeRange(value as CoinglassHeatmapTimeRange);
            }
          }}
          value={timeRange}
        >
          <SelectTrigger className="!h-6 border border-white/2 bg-white/6 px-2.5 py-1 hover:bg-white/6 focus-visible:ring-0 focus-visible:outline-none">
            <span className="text-xs text-slate-50">{timeRange}</span>
          </SelectTrigger>
          <SelectContent align="center">
            {timeRangeOptions.map((option) => (
              <SelectItem
                key={option}
                value={option}
                className="text-sm text-slate-50"
              >
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default LiquidationHeatMapToolBar;
