import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTargetChain, ChainType } from '../DepositModal/store';
import HyperliquidIcon from '../HyperliquidIcon';
// import SolIcon from '@/components/SolIcon';
export const ChainOptions = [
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
  const [targetChain, setTargetChain] = useTargetChain();

  const selectedChain = ChainOptions.find(
    (option) => option.id === targetChain,
  );

  return (
    <div className="flex w-full items-center gap-1">
      <Select
        value={targetChain || ChainType.HYPERCORE}
        onValueChange={(value) => setTargetChain(value as ChainType)}
      >
        <SelectTrigger className="border-white-100 bg-white-300 h-11! w-full items-center! px-3 hover:bg-white/8">
          <SelectValue>
            <div className="flex h-full flex-row items-start justify-center gap-2">
              <span className="text-[15px] text-slate-500">To:</span>
              {selectedChain && (
                <div className="flex items-center gap-1 text-[15px]">
                  {selectedChain?.icon}
                  <span>{selectedChain?.name}</span>
                </div>
              )}
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="border-white-100 backdrop-blur-[50px]">
          {ChainOptions.map((chain) => (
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
