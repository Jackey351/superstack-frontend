import { Button } from '@/components/ui/button';
import { useSwapContext } from '@/components/SwapModal/context';
import { cn } from '@/lib/utils';
import AccountAndChainSelector from './AccountAndChainSelector';
import TokenSelectTrigger from '../TokenSelect/TokenSelectTrigger';
import TokenAmountInput from '@/components/TokenAmountInput';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const Transfer = () => {
  const {
    form,
    calculator,
    disabled,
    buttonText,
    selectedToken,
    handleSwap,
    isLoading,
    allowance,
  } = useSwapContext();

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-9 overflow-hidden')}>
      <div className="flex flex-col">
        <TokenAmountInput
          form={form}
          calculator={calculator}
          token={{
            amountInNative: selectedToken?.amountInNative ?? '0',
            amountInUSD: selectedToken?.amountInUSD ?? '0',
            displaySymbol: selectedToken?.symbol ?? '',
          }}
          disabled={disabled}
          handleSubmit={handleSwap}
          isLoading={isLoading}
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button>Log</Button>
          </PopoverTrigger>
          <PopoverContent>
            <pre>{JSON.stringify(allowance, null, 2)}</pre>
          </PopoverContent>
        </Popover>
        <TokenSelectTrigger />
        <AccountAndChainSelector />

        <Button
          disabled={disabled}
          className="mt-4 w-full rounded-full"
          size="lg"
          onClick={handleSwap}
        >
          {buttonText}
        </Button>
      </div>
    </div>
  );
};

export default Transfer;
