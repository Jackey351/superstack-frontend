import { useFilterCustom } from '@/components/CustomFilters/atoms';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import SolIcon from '@/components/SolIcon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IS_PROD_ENV, IS_UAT_ENV } from '@/constants';
import { cn } from '@/lib/utils';
import React, { useMemo } from 'react';

interface ChainSelectorProps {
  className?: string;
}

export const ChainSelector: React.FC<ChainSelectorProps> = ({ className }) => {
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const selectedChains = filterCustom.spots.chains;

  const chains = useMemo(() => {
    return [
      !IS_PROD_ENV &&
        !IS_UAT_ENV && {
          icon: <SolIcon className="size-4" />,
          name: 'Solana',
          value: 'solana',
        },
      {
        icon: <HyperliquidIcon className="size-4" />,
        name: 'HyperCore',
        value: 'hypercore',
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
          spots: {
            ...filterCustom.spots,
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
          {selectedChain?.icon}
          {selectedChain?.name}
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
              {option.icon}
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      )}
    </Select>
  );
};
