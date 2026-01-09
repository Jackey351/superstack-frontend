import HyperliquidIcon from '@/components/HyperliquidIcon';
import LighterIcon from '@/components/LighterIcon';
import Tooltip from '@/components/Tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IS_PROD_ENV, IS_UAT_ENV } from '@/constants';
import { cn } from '@/lib/utils';
import { useAtom } from 'jotai';
import React, { useMemo } from 'react';
import { perpsFilterAtom } from '../../hooks/usePerpsTableData';

interface PerpsChainSelectorProps {
  className?: string;
  filterAtom: typeof perpsFilterAtom;
}

export const PerpsChainSelector: React.FC<PerpsChainSelectorProps> = ({
  className,
  filterAtom,
}) => {
  const [filter, setFilter] = useAtom(filterAtom);
  const selectedChains = filter.chains || ['hypercore'];

  const chains = useMemo(() => {
    return [
      {
        icon: <HyperliquidIcon className="size-4" />,
        name: 'Hyperliquid',
        value: 'hypercore',
        disabled: false,
      },
      {
        icon: <LighterIcon className="size-4" />,
        name: 'Lighter',
        value: 'lighter',
        disabled: IS_PROD_ENV || IS_UAT_ENV,
      },
    ];
  }, []);

  const selectedChain = chains.find(
    (chain) => chain.value === selectedChains[0],
  );

  return (
    <Select
      value={selectedChains[0]}
      onValueChange={(newValue) =>
        setFilter({
          ...filter,
          chains: [newValue],
        })
      }
    >
      <SelectTrigger
        className={cn(
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-lg py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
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
        <SelectContent className="w-auto" align="center" sideOffset={3}>
          {chains.map((option) =>
            option.disabled ? (
              <Tooltip
                key={option.value}
                side="right"
                sideOffset={8}
                trigger={
                  <div>
                    <SelectItem
                      value={option.value}
                      disabled={option.disabled}
                      className={cn('py-2', 'opacity-40')}
                    >
                      <div className="flex items-center gap-2">
                        {option.icon}
                        {option.name}
                      </div>
                    </SelectItem>
                  </div>
                }
              >
                Coming Soon
              </Tooltip>
            ) : (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="py-2"
              >
                <div className="flex items-center gap-2">
                  {option.icon}
                  {option.name}
                </div>
              </SelectItem>
            ),
          )}
        </SelectContent>
      )}
    </Select>
  );
};
