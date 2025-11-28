import { useCallback, useState } from 'react';
import { useSubAccountTransferContext } from '../context';
import { useTranslations } from 'next-intl';
import { SubAccountTransferType } from '../context/types';
import { toast } from 'sonner';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import BigNumber from 'bignumber.js';
import { useActiveWallet } from '@/context/wallet';

export const useSubmit = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    type,
    selectedAccountAddress,
    selectedToken,
    form,
    calculator,
    setIsOpen,
    accountList,
  } = useSubAccountTransferContext();
  const amountInUSD = form.watch('core.pay.amountInUSD');
  const amountInNative = form.watch('core.pay.amountInNative');
  const t = useTranslations();
  const { refetchHyperliquidSubAccounts } = useActiveWallet();

  const handleSubmit = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!selectedAccountAddress || !selectedToken) {
        return;
      }
      const amount = `${amountInNative} ${selectedToken?.displaySymbol}`;
      const accountName =
        type === SubAccountTransferType.Deposit
          ? (accountList.find(
              (account) => account.address === selectedAccountAddress,
            )?.name ?? '')
          : (accountList.find((account) => account.isMaster)?.name ?? '');
      const loadingToast = toast.loading(
        t('sub_account_transfer_loading_toast', { amount, accountName }),
      );
      setIsLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let hyperliquidResponse: any;
      try {
        if (selectedToken?.isHyperPerpsUSDC) {
          hyperliquidResponse =
            await hyperliquidService.exchangeClient?.subAccountTransfer({
              isDeposit: type === SubAccountTransferType.Deposit,
              subAccountUser: selectedAccountAddress,
              usd: BigNumber(amountInUSD)
                .times(1000000)
                .decimalPlaces(0)
                .toNumber(),
            });
        } else {
          hyperliquidResponse =
            await hyperliquidService.exchangeClient?.subAccountSpotTransfer({
              isDeposit: type === SubAccountTransferType.Deposit,
              subAccountUser: selectedAccountAddress,
              token: `${selectedToken?.symbol}:${selectedToken?.address}`,
              amount: amountInNative,
            });
        }
        processHyperliquidError(hyperliquidResponse);
        toast.success(
          t('sub_account_transfer_success_toast', { amount, accountName }),
          {
            id: loadingToast,
          },
        );
        calculator.handlePayAmountInUSDChange({
          value: '',
        });
        setIsOpen(false);
      } catch (error) {
        toast.error(
          (error as Error)?.message ||
            String(error) ||
            t('sub_account_transfer_failed_toast'),
          {
            id: loadingToast,
          },
        );
      } finally {
        setIsLoading(false);
        refetchHyperliquidSubAccounts();
      }
    },
    [
      accountList,
      amountInNative,
      amountInUSD,
      calculator,
      selectedAccountAddress,
      selectedToken,
      setIsOpen,
      t,
      type,
      refetchHyperliquidSubAccounts,
    ],
  );

  return {
    handleSubmit,
    isLoading,
  };
};
