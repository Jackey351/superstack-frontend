'use client';

import React from 'react';
import { useBankWithdrawStatus, BankWithdrawStatus } from './store';
import { useTranslations } from 'next-intl';
import StatusIndicatorUI from '../StatusIndicator/StatusIndicatorUI';

const BankWithdrawStatusIndicator = () => {
  const [bankWithdrawStatus] = useBankWithdrawStatus();
  const t = useTranslations();

  // Don't render if status is idle
  if (bankWithdrawStatus.status === BankWithdrawStatus.IDLE) {
    return null;
  }

  const getStatusText = () => {
    if (bankWithdrawStatus.message) {
      return bankWithdrawStatus.message;
    }

    switch (bankWithdrawStatus.status) {
      case BankWithdrawStatus.BRIDGING:
        return t('Bridging_to', {
          chainName: bankWithdrawStatus.toChainName ?? '',
        });
      case BankWithdrawStatus.COMPLETED:
        return t('Withdraw_completed', {
          amount: bankWithdrawStatus.amount ?? '',
          token: bankWithdrawStatus.token ?? '',
        });
      case BankWithdrawStatus.ERROR:
        return t('Withdraw_failed');
      default:
        return t('Processing_with_dots');
    }
  };

  const showStepCounter =
    (bankWithdrawStatus.totalSteps ?? 0) > 1 &&
    (bankWithdrawStatus.currentStep ?? 0) > 0 &&
    (bankWithdrawStatus.status === BankWithdrawStatus.BRIDGING ||
      bankWithdrawStatus.status === BankWithdrawStatus.WITHDRAWING);

  return (
    <StatusIndicatorUI
      statusText={getStatusText()}
      isLoading={
        bankWithdrawStatus.status === BankWithdrawStatus.BRIDGING ||
        bankWithdrawStatus.status === BankWithdrawStatus.WITHDRAWING
      }
      isError={bankWithdrawStatus.status === BankWithdrawStatus.ERROR}
      isSuccess={bankWithdrawStatus.status === BankWithdrawStatus.COMPLETED}
      showStepCounter={showStepCounter}
      currentStep={bankWithdrawStatus.currentStep}
      totalSteps={bankWithdrawStatus.totalSteps}
    ></StatusIndicatorUI>
  );
};

export default BankWithdrawStatusIndicator;
