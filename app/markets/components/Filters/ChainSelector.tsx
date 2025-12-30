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
import Tooltip from '@/components/Tooltip';
import { IS_PROD_ENV, IS_UAT_ENV } from '@/constants';
import { cn } from '@/lib/utils';
import IconEthereum from '@/public/icon-ethereum.svg';
import IconBase from '@/public/icon-base.svg';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import React, { useMemo } from 'react';
import LighterIcon from '@/components/LighterIcon';

interface ChainSelectorProps {
  className?: string;
}

export const ChainSelector: React.FC<ChainSelectorProps> = ({ className }) => {
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const selectedChains = filterCustom.spots.chains;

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
      {
        icon: <SolIcon className="size-4" />,
        name: 'Solana',
        value: 'solana',
        disabled: IS_PROD_ENV || IS_UAT_ENV,
      },
      {
        icon: <IconEthereum className="size-4" />,
        name: 'Ethereum',
        value: 'ethereum',
        disabled: IS_PROD_ENV || IS_UAT_ENV,
      },
      {
        icon: <IconArbitrum className="size-4" />,
        name: 'Arbitrum',
        value: 'arbitrum',
        disabled: IS_PROD_ENV || IS_UAT_ENV,
      },
      {
        icon: <IconBase className="size-4" />,
        name: 'Base',
        value: 'base',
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
          'data-[state=open]:bg-white-300 bg-white-300 border-white-200 focus-visible:bg-white-300 !h-8 rounded-lg py-0 outline-none hover:bg-white/8 focus-visible:ring-0!',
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
                      {option.icon}
                      {option.name}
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
                {option.icon}
                {option.name}
              </SelectItem>
            ),
          )}
        </SelectContent>
      )}
    </Select>
  );
};
