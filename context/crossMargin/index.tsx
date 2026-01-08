'use client';

import { createContext, FC, useCallback, useContext, useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import AccountModeModal from '@/components/AccountModeModal';

export type CrossMarginAccountMode = 'basic' | 'unified';

interface CrossMarginContextType {
  accountMode: CrossMarginAccountMode;
  setAccountMode: (mode: CrossMarginAccountMode) => void;
  isCrossMarginEnabled: boolean;
  requestSwitchToUnified: () => void;
  requestSwitchToBasic: () => void;
}

export const CrossMarginContext = createContext<CrossMarginContextType>({
  accountMode: 'basic',
  setAccountMode: () => {},
  isCrossMarginEnabled: true,
  requestSwitchToUnified: () => {},
  requestSwitchToBasic: () => {},
});

export const CrossMarginProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const t = useTranslations();
  const isCrossMarginEnabled = true;
  const [accountMode, setAccountMode] =
    useState<CrossMarginAccountMode>('basic');
  const [modalType, setModalType] = useState<'unified' | 'basic' | null>(null);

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
