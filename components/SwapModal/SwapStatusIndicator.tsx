'use client';

import React from 'react';
import { useSwapStatus, SwapStatus } from './store';
import { useTranslations } from 'next-intl';
import StatusIndicatorUI from '../StatusIndicator/StatusIndicatorUI';

const SwapStatusIndicator = () => {
  const [swapStatus] = useSwapStatus();
  const t = useTranslations();

  // Don't render if status is idle
  if (swapStatus.status === SwapStatus.IDLE) {
    return null;
  }

  const getStatusText = () => {
    if (swapStatus.message) {
      return swapStatus.message;
    }

    switch (swapStatus.status) {
      case SwapStatus.SWAPPING:
        return t('Transferring_to', {
          receiveToken: swapStatus.receiveToken ?? '',
        });
      case SwapStatus.COMPLETED:
        return t('Transfer_completed', {
          amount: swapStatus.amount ?? '',
          payToken: swapStatus.payToken ?? '',
          receiveToken: swapStatus.receiveToken ?? '',
          targetAccountName: swapStatus.targetAccountName ?? '',
        });
      case SwapStatus.ERROR:
        return t('Transfer_failed');
      default:
        return t('Transferring_with_dots');
    }
  };

  return (
    <StatusIndicatorUI
      statusText={getStatusText()}
      isLoading={swapStatus.status === SwapStatus.SWAPPING}
      isError={swapStatus.status === SwapStatus.ERROR}
      isSuccess={swapStatus.status === SwapStatus.COMPLETED}
    ></StatusIndicatorUI>
  );
};

export default SwapStatusIndicator;
