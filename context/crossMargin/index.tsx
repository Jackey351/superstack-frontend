'use client';

import {
  createContext,
  FC,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'next/navigation';
import AccountModeModal from '@/components/AccountModeModal';

export type CrossMarginAccountMode = 'basic' | 'unified';

interface CrossMarginContextType {
  accountMode: CrossMarginAccountMode;
  isCrossMarginEnabled: boolean;
  requestSwitchToUnified: () => void;
  requestSwitchToBasic: () => void;
}

export const CrossMarginContext = createContext<CrossMarginContextType>({
  accountMode: 'basic',
  isCrossMarginEnabled: false,
  requestSwitchToUnified: () => {},
  requestSwitchToBasic: () => {},
});

export const CrossMarginProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const searchParams = useSearchParams();
  const initializedRef = useRef(false);
  const [isCrossMarginEnabled, setIsCrossMarginEnabled] = useState(() => {
    return searchParams.has('cm');
  });
  const [accountMode, setAccountMode] =
    useState<CrossMarginAccountMode>('basic');
  const [modalType, setModalType] = useState<'unified' | 'basic' | null>(null);

  if (!initializedRef.current && searchParams.has('cm')) {
    initializedRef.current = true;
    if (!isCrossMarginEnabled) {
      setIsCrossMarginEnabled(true);
    }
  }

  const requestSwitchToUnified = useCallback(() => {
    setModalType('unified');
  }, []);

  const requestSwitchToBasic = useCallback(() => {
    setModalType('basic');
  }, []);

  const handleConfirm = useCallback(() => {
    if (modalType === 'unified') {
      setAccountMode('unified');
    } else if (modalType === 'basic') {
      setAccountMode('basic');
    }
    setModalType(null);
  }, [modalType]);

  const handleClose = useCallback(() => {
    setModalType(null);
  }, []);

  return (
    <CrossMarginContext.Provider
      value={{
        accountMode,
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
