'use client';

import React from 'react';
import { useWithdrawStatus, WithdrawStatus } from './store';
import { useTranslations } from 'next-intl';
import StatusIndicatorUI from '../StatusIndicator/StatusIndicatorUI';

const WithdrawStatusIndicator = () => {
  const [withdrawStatus] = useWithdrawStatus();
  const t = useTranslations();

  // Don't render if status is idle
  if (withdrawStatus.status === WithdrawStatus.IDLE) {
    return null;
  }

  const getStatusText = () => {
    if (withdrawStatus.message) {
      return withdrawStatus.message;
    }

    switch (withdrawStatus.status) {
      case WithdrawStatus.WITHDRAWING:
        return t('Withdrawing_on', {
          chainName: withdrawStatus.fromChainName ?? '',
        });
      case WithdrawStatus.BRIDGING:
        return t('Bridging_to', {
          chainName: withdrawStatus.toChainName ?? '',
        });
      case WithdrawStatus.COMPLETED:
        return t('Withdraw_completed', {
          amount: withdrawStatus.amount ?? '',
          token: withdrawStatus.token ?? '',
        });
      case WithdrawStatus.ERROR:
        return t('Withdraw_failed');
      default:
        return t('Processing_with_dots');
    }
  };

  const showStepCounter =
    (withdrawStatus.totalSteps ?? 0) > 1 &&
    (withdrawStatus.currentStep ?? 0) > 0 &&
    (withdrawStatus.status === WithdrawStatus.WITHDRAWING ||
      withdrawStatus.status === WithdrawStatus.BRIDGING);

  return (
    <StatusIndicatorUI
      statusText={getStatusText()}
      isLoading={
        withdrawStatus.status === WithdrawStatus.WITHDRAWING ||
        withdrawStatus.status === WithdrawStatus.BRIDGING
      }
      isError={withdrawStatus.status === WithdrawStatus.ERROR}
      isSuccess={withdrawStatus.status === WithdrawStatus.COMPLETED}
      showStepCounter={showStepCounter}
      currentStep={withdrawStatus.currentStep}
      totalSteps={withdrawStatus.totalSteps}
    ></StatusIndicatorUI>
  );
};

export default WithdrawStatusIndicator;
