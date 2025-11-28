import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { BorrowActionsType } from './types';
import { TokenView } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  BorrowedAsset,
  CollateralAsset,
  CrossMarginBorrowQuoteResponse,
  CrossMarginRepayQuoteResponse,
  Network,
  useActiveWallet,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { AxiosError } from 'axios';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import BigNumber from 'bignumber.js';

export function useSubmit({
  form,
  // type,
  // selectedCollateralToken,
  // selectedBorrowToken,
  setIsOpen,
  borrowQuote,
  repayQuote,
  currentPosition,
  repaySelectedToken,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  selectedCollateralToken: TokenView | null;
  selectedBorrowToken: TokenView | null;
  setIsOpen: (isOpen: boolean) => void;
  borrowQuote: CrossMarginBorrowQuoteResponse | undefined;
  repayQuote: CrossMarginRepayQuoteResponse | undefined;
  currentPosition: UserOpenPositionsResponse['positions'][number] | undefined;
  repaySelectedToken: AccountToken | undefined;
}) {
  const { wallet } = useActiveWallet();
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations();

  const handleBorrow = useCallback(async () => {
    if (!wallet?.ethereumAddress || !borrowQuote) {
      return;
    }
    let toastId: string | number | undefined = undefined;
    try {
      setIsLoading(true);
      toastId = toast.loading(t('Borrowing'));
      const collateralAmount = form.getValues('core.pay.amountInNative');
      const borrowAmount = form.getValues('core.receive.amountInNative');
      await wallet.borrowCrossMargin({
        network: Network.Ethereum,
        address: wallet.ethereumAddress,
        quote_id: borrowQuote.quote_id,
        collateral_assets: {
          [CollateralAsset.HypercoreSpotBTC]: collateralAmount,
        },
        borrowed_asset: BorrowedAsset.HypercorePerpsUSDC,
        borrowed_amount: borrowAmount,
      });
      dispatchEvent(new Event('corss-margin-refresh'));
      setIsOpen(false);
      form.reset();
      toast.success(t('Borrowed successfully'), {
        id: toastId,
      });
    } catch (error) {
      console.log('error: ', error);
      toast.error(
        String(
          (error as AxiosError<{ error: string }>)?.response?.data?.error ||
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
  }, [borrowQuote, form, setIsOpen, t, wallet]);

  const handleRepay = useCallback(async () => {
    let toastId: string | number | undefined = undefined;
    try {
      if (!wallet?.ethereumAddress || !repayQuote || !repaySelectedToken) {
        return;
      }
      setIsLoading(true);
      toastId = toast.loading(t('Repaying'));
      if (repaySelectedToken?.isHyperSpotUSDC) {
        await collectHyperliquidBalance({
          walletAddress: wallet?.ethereumAddress,
          direction: 'toPerps',
          amount: BigNumber(repayQuote?.repay_amount ?? '0')
            .dp(2, BigNumber.ROUND_UP)
            .toString(),
        });
      }
      await wallet?.repayCrossMargin({
        position_id: currentPosition?.position_id ?? '',
        quote_id: repayQuote?.quote_id ?? '',
        repay_asset: BorrowedAsset.HypercorePerpsUSDC,
        repay_amount: repayQuote?.repay_amount ?? '0',
      });
      dispatchEvent(new Event('corss-margin-refresh'));
      setIsOpen(false);
      form.reset();
      toast.success(t('Repayed successfully'), {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        String(
          (error as AxiosError<{ error: string }>)?.response?.data?.error ||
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
    wallet,
    repayQuote,
    t,
    repaySelectedToken,
    currentPosition?.position_id,
    setIsOpen,
    form,
  ]);

  const handleAdjust = useCallback(async () => {
    let toastId: string | number | undefined = undefined;
    try {
      setIsLoading(true);
      toastId = toast.loading(t('Adjusting'));
      const collateralAmount = form.getValues('core.pay.amountInNative');
      await wallet?.adjustCrossMarginMargin({
        position_id: currentPosition?.position_id ?? '',
        is_add_margin: true,
        collateral_assets: {
          [CollateralAsset.HypercoreSpotBTC]: collateralAmount,
        },
      });
      dispatchEvent(new Event('corss-margin-refresh'));
      setIsOpen(false);
      form.reset();
      toast.success(t('Adjusted successfully'), {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        String(
          (error as AxiosError<{ error: string }>)?.response?.data?.error ||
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
  }, [t, form, wallet, currentPosition?.position_id, setIsOpen]);

  return useMemo(() => {
    return {
      handleBorrow,
      handleRepay,
      handleAdjust,
      isLoading,
    };
  }, [handleBorrow, handleRepay, handleAdjust, isLoading]);
}
