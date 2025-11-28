'use client';

import React from 'react';
import { DepositStatus, useDepositStatus } from './store';
import { useTranslations } from 'next-intl';
import StatusIndicatorUI from '../StatusIndicator/StatusIndicatorUI';

const DepositStatusIndicator = () => {
  const [depositStatus] = useDepositStatus();
  const t = useTranslations();

  // Don't render if status is idle
  if (depositStatus.status === DepositStatus.IDLE) {
    return null;
  }

  const getStatusText = () => {
    if (depositStatus.message) {
      return depositStatus.message;
    }

    switch (depositStatus.status) {
      case DepositStatus.SIGNING:
        return t('Awaiting Confirmation');
      case DepositStatus.DEPOSITING:
        return t('Depositing_on', {
          chainName: depositStatus.fromChainName ?? '',
        });
      case DepositStatus.BRIDGING:
        return t('Bridging_to', { chainName: depositStatus.toChainName ?? '' });
      case DepositStatus.COMPLETED:
        return t('Deposit_completed', {
          amount: depositStatus.amount ?? '',
          token: depositStatus.token ?? '',
        });
      case DepositStatus.APPROVING:
        return t('Approving', { token: depositStatus.token ?? '' });
      case DepositStatus.ERROR:
        return t('Deposit_failed');
      default:
        return t('Depositing_with_dots');
    }
  };

  const showStepCounter =
    (depositStatus.totalSteps ?? 0) > 1 &&
    (depositStatus.currentStep ?? 0) > 0 &&
    (depositStatus.status === DepositStatus.SIGNING ||
      depositStatus.status === DepositStatus.DEPOSITING ||
      depositStatus.status === DepositStatus.BRIDGING);

  return (
    <StatusIndicatorUI
      statusText={getStatusText()}
      isLoading={
        depositStatus.status === DepositStatus.SIGNING ||
        depositStatus.status === DepositStatus.DEPOSITING ||
        depositStatus.status === DepositStatus.BRIDGING
      }
      isError={depositStatus.status === DepositStatus.ERROR}
      isSuccess={depositStatus.status === DepositStatus.COMPLETED}
      showStepCounter={showStepCounter}
      currentStep={depositStatus.currentStep}
      totalSteps={depositStatus.totalSteps}
    ></StatusIndicatorUI>
  );
};

export default DepositStatusIndicator;
