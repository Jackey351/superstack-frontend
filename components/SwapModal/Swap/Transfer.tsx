import { Button } from '@/components/ui/button';
import { useCallback, useEffect, useState } from 'react';
import { SwapModalStep, useSwapContext } from '../context';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import AmountInput from '@/components/ActiveWallet/routes/Send/AmountInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChainType } from '@/components/DepositModal/store';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import { truthy } from '@/lib/utils';
import ArrowUpDown from '@/public/ArrowUpDown.svg';
import TokenSelect from '../TokenSelect/TokenSelect';
import LighterIcon from '@/components/LighterIcon';

const Transfer = () => {
  const {
    form,
    selectedPayToken,
    disabled,
    buttonText,
    sourceChain,
    setSourceChain,
    targetChain,
    setTargetChain,
    handleSwap,
    handlePayInputChange,
    handlePayQuickAmountClick,
  } = useSwapContext();
  const { currentStep } = useSwapContext();

  const t = useTranslations();

  const [currentEditting, setCurrentEditting] = useState<'usd' | 'native'>(
    'native',
  );

  const ChainOptions = [
    {
      id: ChainType.HYPERCORE,
      name: 'HyperCore Perps',
      icon: <HyperliquidIcon className="size-4" />,
    },
    {
      id: ChainType.HYPERCORE_SPOT,
      name: 'HyperCore Spot',
      icon: <HyperliquidIcon className="size-4" />,
    },
    {
      id: ChainType.LIGHTER,
      name: 'Lighter Perps',
      icon: <LighterIcon className="size-4" />,
    },
  ].filter(truthy);

  const selectedFromChain = ChainOptions.find(
    (option) => option.id === sourceChain,
  );

  const selectedToChain = ChainOptions.find(
    (option) => option.id === targetChain,
  );

  const handleSwitchEditting = useCallback(() => {
    setCurrentEditting((prev) => (prev === 'usd' ? 'native' : 'usd'));
  }, []);

  // const handleSwitchChain = useCallback(() => {
  //   setSourceChain(targetChain);
  //   setTargetChain(sourceChain);
  // }, [setSourceChain, setTargetChain, sourceChain, targetChain]);

  useEffect(() => {
    if (currentStep === SwapModalStep.Swap) {
      setTimeout(() => {
        form.setValue('core.pay.amountInNative', '');
      }, 1);
    }
  }, [currentStep, form]);

  useEffect(() => {
    if (selectedPayToken?.id === 'hyper-perps-usdc') {
      setSourceChain(ChainType.HYPERCORE);
      setTargetChain(ChainType.HYPERCORE_SPOT);
    } else if (selectedPayToken?.id === 'hyper-spot-usdc') {
      setSourceChain(ChainType.HYPERCORE_SPOT);
      setTargetChain(ChainType.HYPERCORE);
    } else if (selectedPayToken?.id === 'lighter-perps-usdc') {
      setSourceChain(ChainType.LIGHTER);
      setTargetChain(ChainType.HYPERCORE);
    }
  }, [selectedPayToken, setSourceChain, setTargetChain]);

  return (
    <div className={cn('flex w-full flex-1 flex-col gap-9 overflow-hidden')}>
      <div className="flex flex-col">
        <AmountInput
          form={form}
          handleChangeAmount={(value) => {
            handlePayInputChange(value);
          }}
          handleClickMax={(e) => handlePayQuickAmountClick(e, 'max')}
          currentEditting={currentEditting}
          handleSwitchEditting={handleSwitchEditting}
          tokenSymbol={
            (selectedPayToken?.displaySymbol || selectedPayToken?.symbol) ?? ''
          }
          tokenDecimals={selectedPayToken?.decimals ?? 0}
        />
        <TokenSelect selectedToken={selectedPayToken} />

        <div className="flex items-center gap-1 pt-4">
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <label className="">{t('From')}</label>
            </div>

            <Select
              value={targetChain || ChainType.HYPERCORE}
              onValueChange={(value) => setSourceChain(value as ChainType)}
            >
              <SelectTrigger className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8">
                <SelectValue>
                  <div className="flex h-full flex-col items-start justify-center text-sm">
                    {targetChain && (
                      <div className="flex items-center gap-1">
                        {selectedFromChain?.icon}
                        <span>{selectedFromChain?.name}</span>
                      </div>
                    )}
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="border-white-100 backdrop-blur-[50px]">
                {ChainOptions.filter(
                  (item) =>
                    (selectedPayToken?.id === 'hyper-perps-usdc' &&
                      item.id === ChainType.HYPERCORE) ||
                    (selectedPayToken?.id === 'hyper-spot-usdc' &&
                      item.id === ChainType.HYPERCORE_SPOT) ||
                    (selectedPayToken?.id === 'lighter-perps-usdc' &&
                      item.id === ChainType.LIGHTER),
                ).map((chain) => (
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
          <div className="flex h-full flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="h-4"></div>
            </div>
            <div className="flex h-10.5 w-full items-center justify-center">
              <ArrowUpDown
                className="rotate-90 text-[#0092FF]"
                // onClick={handleSwitchChain}
              />
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <label className="">{t('To')}</label>
            </div>

            <Select
              value={targetChain || ChainType.HYPERCORE}
              onValueChange={(value) => setTargetChain(value as ChainType)}
            >
              <SelectTrigger className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8">
                <SelectValue>
                  <div className="flex h-full flex-col items-start justify-center text-sm">
                    {targetChain && (
                      <div className="flex items-center gap-1">
                        {selectedToChain?.icon}
                        <span>{selectedToChain?.name}</span>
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
        </div>

        <Button
          disabled={disabled}
          className="mt-4 w-full rounded-full"
          size="lg"
          onClick={() => handleSwap()}
        >
          {buttonText}
        </Button>
      </div>
    </div>
  );
};

export default Transfer;
