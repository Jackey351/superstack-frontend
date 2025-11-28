import { PerpsTimeframe } from '@/api/perps';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMounted } from '@/hooks/use-mounted';
import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import React from 'react';

export const PerpsTimeframeOptions = [
  { label: '15m', value: PerpsTimeframe.M15 },
  { label: '30m', value: PerpsTimeframe.M30 },
  { label: '1h', value: PerpsTimeframe.H1 },
  { label: '4h', value: PerpsTimeframe.H4 },
  { label: '24h', value: PerpsTimeframe.H24 },
  { label: '7d', value: PerpsTimeframe.D7 },
];

interface TimeSelectorProps {
  className?: string;
}

export const selectedTimeframeAtom = atom<PerpsTimeframe>(PerpsTimeframe.H24);

export const TimeframeSelector: React.FC<TimeSelectorProps> = ({
  className,
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useAtom(
    selectedTimeframeAtom,
  );
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <Select
      value={selectedTimeframe}
      onValueChange={(newValue) =>
        setSelectedTimeframe(newValue as PerpsTimeframe)
      }
    >
      <SelectTrigger
        className={cn(
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-md py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
          className,
        )}
      >
        <SelectValue>{selectedTimeframe}</SelectValue>
      </SelectTrigger>
      <SelectContent className="w-25" align="center" sideOffset={3}>
        {PerpsTimeframeOptions.map((option) => (
          <SelectItem key={option.value} value={option.value} className="py-2">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
