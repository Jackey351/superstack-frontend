import { FilterTrend } from '@/api/markets';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import TrendingIcon from '@/public/fire.svg';
import NewIcon from '@/public/new.svg';
import TopIcon from '@/public/top.svg';
import GainersIcon from '@/public/trending.svg';
import { FC } from 'react';

const Trend: FC<{
  availableTrends: FilterTrend[];
  selectedTrend: FilterTrend;
  onChange: (trend: FilterTrend) => void;
}> = ({ availableTrends, selectedTrend, onChange }) => {
  return (
    <Select
      value={selectedTrend}
      onValueChange={(value) => onChange(value as FilterTrend)}
    >
      <SelectTrigger
        className={cn(
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-md py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="w-40" align="start" sideOffset={3}>
        {availableTrends.includes(FilterTrend.Top) && (
          <SelectItem value={FilterTrend.Top} className="py-2">
            <TopIcon className="size-3" />
            Top
          </SelectItem>
        )}
        {availableTrends.includes(FilterTrend.Trending) && (
          <SelectItem value={FilterTrend.Trending} className="py-2">
            <TrendingIcon className="size-3" />
            Trending
          </SelectItem>
        )}
        {availableTrends.includes(FilterTrend.New) && (
          <SelectItem value={FilterTrend.New} className="py-2">
            <NewIcon className="size-3" />
            New
          </SelectItem>
        )}
        {availableTrends.includes(FilterTrend.Gainers) && (
          <SelectItem value={FilterTrend.Gainers} className="py-2">
            <GainersIcon className="size-3" />
            Gainers
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  );
};

export default Trend;
