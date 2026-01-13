import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSelectedChain, useTargetChain, ChainType } from './store';
import HyperliquidIcon from '../HyperliquidIcon';
import SolIcon from '@/components/SolIcon';
import IconEthereum from '@/public/icon-ethereum.svg';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
import IconBsc from '@/public/icon-bsc.svg';
import { IS_PROD_ENV } from '@/constants';
export const getChainIcon = (chain: ChainType) => {
  switch (chain) {
    case ChainType.HYPERCORE:
      return <HyperliquidIcon className="size-4" />;
    case ChainType.HYPEREVM:
      return <HyperliquidIcon className="size-4" />;
    case ChainType.SOLANA:
      return <SolIcon className="size-4" />;
    case ChainType.ETHEREUM:
      return <IconEthereum className="size-4" />;
    case ChainType.ARBITRUM:
      return <IconArbitrum className="size-4" />;
    case ChainType.BASE:
      return <IconBase className="size-4" />;
    case ChainType.BSC:
      return <IconBsc className="size-4" />;
  }
};
export const getChainName = (chain: ChainType) => {
  switch (chain) {
    case ChainType.HYPERCORE:
      return 'HyperCore';
    case ChainType.HYPEREVM:
      return 'HyperEVM';
    case ChainType.SOLANA:
      return 'Solana';
    case ChainType.ETHEREUM:
      return 'Ethereum';
    case ChainType.ARBITRUM:
      return 'Arbitrum';
    case ChainType.BASE:
      return 'Base';
    case ChainType.BSC:
      return 'BSC';
  }
};
export const FromChainOptions = [
  'solana',
  'hypercore',
  !IS_PROD_ENV && 'ethereum',
  !IS_PROD_ENV && 'arbitrum',
  !IS_PROD_ENV && 'base',
  // !IS_PROD_ENV && 'bsc', // FIXME: not standard usdc on bsc
]
  .filter(Boolean)
  .map((chain) => ({
    id: chain,
    name: getChainName(chain as ChainType),
    icon: getChainIcon(chain as ChainType),
  })) as {
  id: ChainType;
  name: string;
  icon: React.ReactNode;
}[];

export const ToChainOptions = [
  {
    id: 'hypercore',
    name: 'HyperCore',
    icon: <HyperliquidIcon className="size-4" />,
  },
  // {
  //   id: 'solana',
  //   name: 'Solana',
  //   icon: <SolIcon className="size-4" />,
  // },
];
export const SelectChain = () => {
  const [selectedChain, setSelectedChain] = useSelectedChain();
  const [targetChain, setTargetChain] = useTargetChain();

  const selectedFromChain = FromChainOptions.find(
    (option) => option.id === selectedChain,
  );

  const selectedToChain = ToChainOptions.find(
    (option) => option.id === targetChain,
  );

  return (
    <div className="flex w-full items-center gap-2">
      <Select
        value={selectedChain || ChainType.SOLANA}
        onValueChange={(value) => setSelectedChain(value as ChainType)}
      >
        <SelectTrigger className="border-white-100 bg-white-300 h-14! flex-1 items-center! hover:bg-white/8">
          <SelectValue>
            <div className="flex h-full flex-col items-start justify-center gap-0.5">
              <span className="text-[13px] text-slate-500">From:</span>
              {selectedChain && (
                <div className="flex items-center gap-1.5 text-[15px]">
                  {selectedFromChain?.icon}
                  <span>{selectedFromChain?.name}</span>
                </div>
              )}
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="border-white-100 backdrop-blur-[50px]">
          {FromChainOptions.map((chain) => (
            <SelectItem
              key={chain.id}
              value={chain.id}
              className="flex h-10! items-center!"
            >
              <div className="flex items-center gap-2">
                {chain.icon}
                <div className="flex flex-col items-start">
                  <span className="text-[15px]">{chain.name}</span>
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={targetChain || ChainType.HYPERCORE}
        onValueChange={(value) => setTargetChain(value as ChainType)}
      >
        <SelectTrigger className="border-white-100 bg-white-300 h-14! flex-1 items-center! hover:bg-white/8">
          <SelectValue>
            <div className="flex h-full flex-col items-start justify-center">
              <span className="text-[13px] text-slate-500">To:</span>
              {targetChain && (
                <div className="flex items-center gap-1.5 text-[15px]">
                  {selectedToChain?.icon}
                  <span>{selectedToChain?.name}</span>
                </div>
              )}
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="border-white-100 backdrop-blur-[50px]">
          {ToChainOptions.map((chain) => (
            <SelectItem
              key={chain.id}
              value={chain.id}
              className="flex h-10! items-center!"
            >
              <div className="flex items-center gap-2">
                {chain.icon}
                <div className="flex flex-col items-start">
                  <span className="text-[15px]">{chain.name}</span>
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
