import { useFilterCustom } from '@/components/CustomFilters/atoms';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import LighterIcon from '@/components/LighterIcon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import React, { useMemo } from 'react';

interface PerpsChainSelectorProps {
  className?: string;
}

export const PerpsChainSelector: React.FC<PerpsChainSelectorProps> = ({
  className,
}) => {
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const selectedChains = filterCustom.perps.chains || ['hypercore'];

  const chains = useMemo(() => {
    return [
      {
        icon: <HyperliquidIcon className="size-4" />,
        name: 'HyperCore',
        value: 'hypercore',
      },
      {
        icon: <LighterIcon className="size-4" />,
        name: 'Lighter',
        value: 'lighter',
      },
    ].filter(Boolean) as {
      icon: React.ReactNode;
      name: string;
      value: string;
    }[];
  }, []);

  const selectedChain = chains.find(
    (chain) => chain.value === selectedChains[0],
  );

  return (
    <Select
      value={selectedChains[0]}
      onValueChange={(newValue) =>
        setFilterCustom({
          ...filterCustom,
          perps: {
            ...filterCustom.perps,
            chains: [newValue],
          },
        })
      }
    >
      <SelectTrigger
        className={cn(
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-md py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
          className,
        )}
        hideChevron={chains.length === 1}
      >
        <SelectValue>
          <div className="flex items-center gap-2">
            {selectedChain?.icon}
            {selectedChain?.name}
          </div>
        </SelectValue>
      </SelectTrigger>
      {chains.length > 1 && (
        <SelectContent className="w-auto" align="start" sideOffset={3}>
          {chains.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="py-2"
            >
              <div className="flex items-center gap-2">
                {option.icon}
                {option.name}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      )}
    </Select>
  );
};
