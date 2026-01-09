'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import StatusIndicatorUI from '../StatusIndicator/StatusIndicatorUI';
import { atom, useAtom } from 'jotai';
import { formatAddress } from '@/lib/utils';

export enum WalletConnectStatus {
  IDLE = 'idle',
  SIGNING = 'signing',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export interface WalletConnectStatusInfo {
  status: WalletConnectStatus;
  currentStep?: number;
  totalSteps?: number;
  message?: string;
  walletAddress?: string;
}

export const walletConnectStatusAtom = atom<WalletConnectStatusInfo>({
  status: WalletConnectStatus.IDLE,
  currentStep: 0,
  totalSteps: 0,
  message: '',
  walletAddress: '',
});

export const useWalletConnectStatus = () => useAtom(walletConnectStatusAtom);

const WalletConnectStatusIndicator = () => {
  const [walletConnectStatus] = useWalletConnectStatus();
  const t = useTranslations();

  // Don't render if status is idle
  if (walletConnectStatus.status === WalletConnectStatus.IDLE) {
    return null;
  }

  const getStatusText = () => {
    if (walletConnectStatus.message) {
      return walletConnectStatus.message;
    }

    switch (walletConnectStatus.status) {
      case WalletConnectStatus.SIGNING:
        return t('Awaiting Confirmation');
      case WalletConnectStatus.COMPLETED:
        return t('WalletConnect_completed', {
          wallet: formatAddress(walletConnectStatus.walletAddress, 4, 4) ?? '',
        });
      case WalletConnectStatus.ERROR:
        return t('WalletConnect_failed');
      default:
        return '';
    }
  };

  const showStepCounter =
    (walletConnectStatus.totalSteps ?? 0) > 1 &&
    (walletConnectStatus.currentStep ?? 0) > 0 &&
    walletConnectStatus.status === WalletConnectStatus.SIGNING;

  return (
    <StatusIndicatorUI
      statusText={getStatusText()}
      isLoading={walletConnectStatus.status === WalletConnectStatus.SIGNING}
      isError={walletConnectStatus.status === WalletConnectStatus.ERROR}
      isSuccess={walletConnectStatus.status === WalletConnectStatus.COMPLETED}
      showStepCounter={showStepCounter}
      currentStep={walletConnectStatus.currentStep}
      totalSteps={walletConnectStatus.totalSteps}
    ></StatusIndicatorUI>
  );
};

export default WalletConnectStatusIndicator;
