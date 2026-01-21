import { useCallback, useState } from 'react';
import { useSubAccountTransferContext } from '../context';
import { useTranslations } from 'next-intl';
import { SubAccountTransferType } from '../context/types';
import { toast } from 'sonner';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import BigNumber from 'bignumber.js';
import { useActiveWallet } from '@/context/wallet';
import { getMainAccountInfo, lighterService } from '@/services/lighter';
import { recordLighterTransferActivity } from '@/api/activity';

export const useSubmit = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    type,
    selectedAccountAddress,
    selectedAccountIndex,
    selectedToken,
    form,
    calculator,
    setIsOpen,
    accountList,
  } = useSubAccountTransferContext();
  const amountInUSD = form.watch('core.pay.amountInUSD');
  const amountInNative = form.watch('core.pay.amountInNative');
  const t = useTranslations();
  const { wallet, refetchHyperliquidSubAccounts } = useActiveWallet();
  const mainAccountInfo = getMainAccountInfo();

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
        if (selectedToken?.isLighterPerpsUSDC) {
          const nonce = await lighterService.nextNonce({
            account_index: selectedAccountIndex,
            api_key_index: 0,
          });
          const res = await wallet?.walletAPI?.lighterBuildTransaction({
            type: 'Transfer',
            data: {
              usdc_amount: Number(amountInNative),
              from_account_index:
                (type === SubAccountTransferType.Deposit
                  ? mainAccountInfo?.account_index
                  : selectedAccountIndex) ?? 0,
              to_account_index:
                (type === SubAccountTransferType.Deposit
                  ? selectedAccountIndex
                  : mainAccountInfo?.account_index) ?? 0,
              api_key_index: 0,
              expired_at: Date.now() + 10 * 60 * 1000,
              nonce,
              account_index: selectedAccountIndex,
            },
          });
          await lighterService.sendTx({
            tx_type: res?.tx_type ?? 0,
            tx_info: res?.tx_info ?? '',
          });
          recordLighterTransferActivity(selectedAccountIndex);
        } else if (selectedToken?.isHyperPerpsUSDC) {
          hyperliquidResponse =
            await hyperliquidService.orders?.subAccountTransfer(
              {
                isDeposit: type === SubAccountTransferType.Deposit,
                subAccountUser: selectedAccountAddress,
                usd: BigNumber(amountInUSD)
                  .times(1000000)
                  .decimalPlaces(0)
                  .toNumber(),
              },
              {
                mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
                isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
              },
            );
        } else {
          hyperliquidResponse =
            await hyperliquidService.orders?.subAccountSpotTransfer(
              {
                isDeposit: type === SubAccountTransferType.Deposit,
                subAccountUser: selectedAccountAddress,
                token: `${selectedToken?.symbol}:${selectedToken?.address}`,
                amount: amountInNative,
              },
              {
                mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
                isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
              },
            );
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
      selectedAccountAddress,
      selectedToken,
      amountInNative,
      type,
      accountList,
      t,
      calculator,
      setIsOpen,
      selectedAccountIndex,
      mainAccountInfo?.account_index,
      amountInUSD,
      refetchHyperliquidSubAccounts,
      wallet,
    ],
  );

  return {
    handleSubmit,
    isLoading,
  };
};
