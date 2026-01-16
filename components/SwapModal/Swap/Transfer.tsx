import { Button } from '@/components/ui/button';
import { useSwapContext } from '@/components/SwapModal/context';
import { cn } from '@/lib/utils';
import AccountAndChainSelector from './AccountAndChainSelector';
import TokenSelectTrigger from '../TokenSelect/TokenSelectTrigger';
import TokenAmountInput from '@/components/TokenAmountInput';
import { toast } from 'sonner';

const Transfer = () => {
  const {
    form,
    calculator,
    disabled,
    buttonText,
    selectedToken,
    handleSwap,
    isLoading,
    hyperliquidBatchWithdrawAllowance,
    hyperliquidBatchWithdrawAllowanceError,
  } = useSwapContext();

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-9 overflow-hidden')}>
      <div className="flex flex-col">
        <TokenAmountInput
          form={form}
          calculator={calculator}
          token={{
            amountInNative: selectedToken?.withdrawableAmountInNative ?? '0',
            amountInUSD: selectedToken?.withdrawableAmountInUSD ?? '0',
            displaySymbol: selectedToken?.symbol ?? '',
          }}
          disabled={disabled}
          handleSubmit={handleSwap}
          isLoading={isLoading}
        />
        <Button
          onClick={() => {
            navigator.clipboard.writeText(
              JSON.stringify({
                selectedToken,
                hyperliquidBatchWithdrawAllowance,
                hyperliquidBatchWithdrawAllowanceError,
              }),
            );
            toast.success('Copied to clipboard');
          }}
        >
          Copy Log
        </Button>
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
