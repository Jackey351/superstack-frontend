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
import { questBorrowQuote, reuqestSwtichAccountMode } from '@/api/crossMargin';
import { QuestBorrowQuoteResponse } from '@/api/crossMargin';

export type CrossMarginAccountMode = 'basic' | 'unified';

interface CrossMarginContextType {
  accountMode: CrossMarginAccountMode;
  setAccountMode: (mode: CrossMarginAccountMode) => void;
  isCrossMarginEnabled: boolean;
  requestSwitchToUnified: () => void;
  requestSwitchToBasic: () => void;
  borrowQuote: QuestBorrowQuoteResponse | undefined;
  isFetchingBorrowQuote: boolean;
  borrowQuoteError: Error | null;
}

export const CrossMarginContext = createContext<CrossMarginContextType>({
  accountMode: 'basic',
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
  const [accountMode, setAccountMode] =
    useState<CrossMarginAccountMode>('basic');
  const [modalType, setModalType] = useState<'unified' | 'basic' | null>(null);
  const {
    data: borrowQuote,
    isFetching: isFetchingBorrowQuote,
    error: borrowQuoteError,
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
    enabled: !!wallet?.ethereumAddress && accountMode === 'unified',
    refetchInterval: (query) => {
      const expiresAt = query.state.data?.expires_at;
      if (!expiresAt) return 30000;
      const diff = Math.min(Math.max(expiresAt - Date.now() - 5000, 0), 30000);
      return diff;
    },
  });

  const requestSwitchToUnified = useCallback(() => {
    setModalType('unified');
  }, []);

  const requestSwitchToBasic = useCallback(() => {
    setModalType('basic');
  }, []);

  const handleConfirm = useCallback(() => {
    if (wallet?.ethereumMainAddress && modalType && wallet?.userId) {
      reuqestSwtichAccountMode({
        mode: modalType,
        mainAddress: wallet?.ethereumMainAddress ?? '',
        userId: wallet?.userId ?? '',
      })
        .then(() => {
          setAccountMode(modalType);
          setModalType(null);
          toast.success(
            modalType === 'unified'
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
    setAccountMode(
      wallet?.walletInfo?.account_info?.credit_account?.is_unified_account
        ? 'unified'
        : 'basic',
    );
  }, [wallet?.walletInfo?.account_info?.credit_account?.is_unified_account]);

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
