'use client';

import {
  createContext,
  FC,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import AccountModeModal from '@/components/AccountModeModal';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '../wallet';
import { questBorrowQuote, requestSwtichAccountMode } from '@/api/crossMargin';
import { QuestBorrowQuoteResponse } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { hyperliquidService } from '@/services/hyperliquid';

interface CrossMarginContextType {
  accountMode: AccountMode;
  setAccountMode: (mode: AccountMode) => void;
  isCrossMarginEnabled: boolean;
  requestSwitchToUnified: () => void;
  requestSwitchToBasic: () => void;
  borrowQuote: QuestBorrowQuoteResponse | undefined;
  isFetchingBorrowQuote: boolean;
  borrowQuoteError: Error | null;
}

export const CrossMarginContext = createContext<CrossMarginContextType>({
  accountMode: AccountMode.Advanced,
  setAccountMode: () => {},
  isCrossMarginEnabled: true,
  requestSwitchToUnified: () => {},
  requestSwitchToBasic: () => {},
  borrowQuote: undefined,
  isFetchingBorrowQuote: false,
  borrowQuoteError: null,
});

export const CrossMarginProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const isCrossMarginEnabled = true;
  const [accountMode, setAccountMode] = useState<AccountMode>(
    AccountMode.Advanced,
  );
  const [modalType, setModalType] = useState<AccountMode | null>(null);
  const {
    data: borrowQuote,
    isFetching: isFetchingBorrowQuote,
    error: borrowQuoteError,
    refetch: refetchBorrowQuote,
  } = useQuery({
    queryKey: [
      'cross-margin-quest-borrow-quote',
      {
        address: wallet?.ethereumAddress ?? '',
      },
    ],
    queryFn: ({ queryKey: [, params] }) => {
      return questBorrowQuote(params);
    },
    enabled: !!wallet?.ethereumAddress && accountMode === AccountMode.Unified,
    refetchInterval: (query) => {
      const expiresAt = query.state.data?.expires_at;
      if (!expiresAt) return 30000;
      const diff = Math.min(Math.max(expiresAt - Date.now() - 5000, 0), 30000);
      return diff;
    },
  });

  const requestSwitchToUnified = useCallback(() => {
    setModalType(AccountMode.Unified);
  }, []);

  const requestSwitchToBasic = useCallback(() => {
    setModalType(AccountMode.Advanced);
  }, []);

  const handleConfirm = useCallback(() => {
    if (wallet?.ethereumMainAddress && modalType && wallet?.userId) {
      requestSwtichAccountMode({
        mode: (
          {
            [AccountMode.Advanced]: 'advanced',
            [AccountMode.Basic]: 'basic',
            [AccountMode.Unified]: 'unified',
          } as const
        )[modalType],
        mainAddress: wallet?.ethereumMainAddress ?? '',
        userId: wallet?.userId ?? '',
      })
        .then(() => {
          setAccountMode(modalType);
          setModalType(null);
          toast.success(
            modalType === AccountMode.Unified
              ? t('Switched to Unified Mode')
              : t('Switched to Basic Mode'),
          );
          wallet?.walletAPI?.getAndRefreshSession();
        })
        .catch((error) => {
          toast.error(error.message);
        });
    }
  }, [
    modalType,
    t,
    wallet?.ethereumMainAddress,
    wallet?.walletAPI,
    wallet?.userId,
  ]);

  const handleClose = useCallback(() => {
    setModalType(null);
  }, []);

  useEffect(() => {
    const accountMode =
      wallet?.walletInfo?.account_info?.credit_account?.account_mode ??
      AccountMode.Advanced;
    const realAccountMode = wallet?.isSuperstackRootEthereumAddress
      ? accountMode
      : AccountMode.Advanced;
    setAccountMode(realAccountMode);
    hyperliquidService.orders.setIsUnifiedMode(
      realAccountMode === AccountMode.Unified,
    );
  }, [
    wallet?.isSuperstackRootEthereumAddress,
    wallet?.walletInfo?.account_info?.credit_account?.account_mode,
  ]);
  useEffect(() => {
    window.addEventListener(
      'corss-margin-refresh',
      refetchBorrowQuote as EventListener,
    );
    return () => {
      window.removeEventListener(
        'corss-margin-refresh',
        refetchBorrowQuote as EventListener,
      );
    };
  }, [refetchBorrowQuote]);

  return (
    <CrossMarginContext.Provider
      value={{
        accountMode,
        setAccountMode,
        isCrossMarginEnabled,
        requestSwitchToUnified,
        requestSwitchToBasic,
        borrowQuote,
        isFetchingBorrowQuote,
        borrowQuoteError,
      }}
    >
      {children}
      <AccountModeModal
        type={modalType}
        onConfirm={handleConfirm}
        onClose={handleClose}
      />
    </CrossMarginContext.Provider>
  );
};

export const useCrossMargin = () => {
  return useContext(CrossMarginContext);
};
