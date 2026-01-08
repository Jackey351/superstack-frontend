'use client';

import { createContext, FC, useCallback, useContext, useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import AccountModeModal from '@/components/AccountModeModal';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '../wallet';
import { questBorrowQuote } from '@/api/crossMargin';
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
      console.log(params);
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
    if (modalType === 'unified') {
      setAccountMode('unified');
      toast.success(t('Switched to Unified Mode'));
    } else if (modalType === 'basic') {
      setAccountMode('basic');
      toast.success(t('Switched to Basic Mode'));
    }
    setModalType(null);
  }, [modalType, t]);

  const handleClose = useCallback(() => {
    setModalType(null);
  }, []);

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
