import { useCoinPrice } from '@/hooks/use-coin-price';
import BigNumber from 'bignumber.js';
import { useActiveWallet } from '@/context/wallet';
import { useCallback, useState } from 'react';

export function useBuyToken() {
  const { wallet } = useActiveWallet();
  const { solToUsdc } = useCoinPrice();
  const [currentEditting, setCurrentEditting] = useState<'usd' | 'native'>(
    'usd',
  );
  const [amount, setAmount] = useState('');
  const [amountInUsdc, setAmountInUsdc] = useState('');
  const [showProviders, setShowProviders] = useState(false);

  const btnDisabled = Number.isNaN(parseFloat(amount));

  const handleChangeAmount = useCallback(
    (inputValue: string) => {
      if (currentEditting === 'usd') {
        setAmountInUsdc(inputValue);
        if (inputValue === '') {
          setAmount('');
          return;
        }
        const value = BigNumber(inputValue || '0');
        const nativeValue = value.div(solToUsdc);
        setAmount(
          nativeValue.decimalPlaces(9, BigNumber.ROUND_FLOOR).toString(),
        );
      } else {
        setAmount(inputValue);
        if (inputValue === '') {
          setAmountInUsdc('');
          return;
        }
        const value = BigNumber(inputValue || '0');
        const usdValue = value.multipliedBy(solToUsdc);
        setAmountInUsdc(
          usdValue.decimalPlaces(2, BigNumber.ROUND_FLOOR).toString(),
        );
      }
    },
    [currentEditting, solToUsdc],
  );
  const handleSwitchEditting = useCallback(() => {
    setCurrentEditting((prev) => (prev === 'usd' ? 'native' : 'usd'));
  }, []);
  const handleFinish = useCallback(() => {
    setShowProviders(false);
    setAmount('');
  }, []);
  const handleBuy = useCallback(async () => {
    if (!wallet?.solanaAddress) {
      return;
    }
    setShowProviders(true);
  }, [wallet]);

  return {
    amount,
    amountInUsdc,
    handleBuy,
    handleChangeAmount,
    btnDisabled,
    showProviders,
    handleFinish,
    handleSwitchEditting,
    currentEditting,
  };
}
