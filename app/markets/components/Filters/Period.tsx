import { SpotTimeframe } from '@/api/markets';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useAtom } from 'jotai';
import { spotTimeframeAtom } from '../../hooks/useSpotTableData';

interface PeriodProps {
  className?: string;
}

const Period = ({ className }: PeriodProps) => {
  const [filterPeriod, setFilterPeriod] = useAtom(spotTimeframeAtom);

  return (
    <Select
      value={filterPeriod}
      onValueChange={(value) => setFilterPeriod(value as SpotTimeframe)}
    >
      <SelectTrigger
        className={cn(
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-lg py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="w-25" align="center" sideOffset={3}>
        {Object.values(SpotTimeframe).map((option) => (
          <SelectItem key={option} value={option} className="py-2">
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default Period;
