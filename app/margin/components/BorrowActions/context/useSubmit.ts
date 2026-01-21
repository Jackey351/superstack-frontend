import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useActiveWallet } from '@/context/wallet';
import { AxiosError } from 'axios';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
// import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
// import BigNumber from 'bignumber.js';
import { doLoan, doRepay, QuestBorrowQuoteResponse } from '@/api/crossMargin';
import { QuestRepayQuoteResponse } from '@/api/crossMargin';
import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';

export function useSubmit({
  form,
  selectedBorrowToken,
  setIsOpen,
  borrowQuote,
  repayQuote,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  selectedBorrowToken: AccountToken | undefined;
  setIsOpen: (isOpen: boolean) => void;
  borrowQuote: QuestBorrowQuoteResponse | undefined;
  repayQuote: QuestRepayQuoteResponse | undefined;
}) {
  const { wallet } = useActiveWallet();
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations();
  const { refetch: refetchAccount } = useQueryAccountByIds({
    accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
    enabled: !!wallet?.ethereumAddress,
  });

  const handleBorrow = useCallback(async () => {
    if (!wallet?.ethereumAddress || !borrowQuote || !wallet.userId) {
      return;
    }
    let toastId: string | number | undefined = undefined;
    try {
      setIsLoading(true);
      toastId = toast.loading(t('Borrowing'));
      const borrowAmount = form.getValues('core.receive.amountInNative');
      await doLoan({
        user_id: wallet.userId,
        address: wallet.ethereumAddress,
        intent_borrow_asset: 'HyperliquidUSDC',
        intent_borrow_value: borrowAmount,
        destination: selectedBorrowToken?.isHyperSpotUSDC ? 'spot' : 'perps',
      });
      setIsOpen(false);
      form.reset();
      toast.success(t('Borrowed successfully'), {
        id: toastId,
      });
      setTimeout(() => {
        dispatchEvent(new Event('corss-margin-refresh'));
        refetchAccount();
      }, 2000);
    } catch (error) {
      console.log('error: ', error);
      toast.error(
        String(
          (error as AxiosError<{ error: string; message?: string }>)?.response
            ?.data?.message ||
            (error as AxiosError<{ error: string; message?: string }>)?.response
              ?.data?.error ||
            (error as Error)?.message ||
            String(error),
        ),
        {
          id: toastId,
        },
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [
    borrowQuote,
    form,
    setIsOpen,
    t,
    wallet,
    refetchAccount,
    selectedBorrowToken,
  ]);

  const handleRepay = useCallback(async () => {
    let toastId: string | number | undefined = undefined;
    try {
      if (!wallet?.ethereumAddress || !repayQuote || !wallet.userId) {
        return;
      }
      setIsLoading(true);
      toastId = toast.loading(t('Repaying'));
      const repayAmount = form.getValues('core.pay.amountInNative');
      // if (selectedRepayToken?.isHyperSpotUSDC) {
      //   await collectHyperliquidBalance({
      //     walletAddress: wallet?.ethereumAddress,
      //     direction: 'toPerps',
      //     amount: BigNumber(repayQuote?.repay_amount ?? '0')
      //       .dp(2, BigNumber.ROUND_UP)
      //       .toString(),
      //   });
      // }
      const res = await doRepay({
        user_id: wallet.userId,
        address: wallet.ethereumAddress,
        usdc_to_repay: Number(repayAmount),
      });
      if (res.status !== 'success') {
        throw new Error(res.message);
      }

      setIsOpen(false);
      form.reset();
      toast.success(t('Repayed successfully'), {
        id: toastId,
      });
      setTimeout(() => {
        dispatchEvent(new Event('corss-margin-refresh'));
        refetchAccount();
      }, 3000);
    } catch (error) {
      toast.error(
        String(
          (error as AxiosError<{ error: string; message?: string }>)?.response
            ?.data?.message ||
            (error as AxiosError<{ error: string; message?: string }>)?.response
              ?.data?.error ||
            (error as Error)?.message ||
            String(error),
        ),
        {
          id: toastId,
        },
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [wallet, repayQuote, t, setIsOpen, form, refetchAccount]);

  return useMemo(() => {
    return {
      handleBorrow,
      handleRepay,
      isLoading,
    };
  }, [handleBorrow, handleRepay, isLoading]);
}
