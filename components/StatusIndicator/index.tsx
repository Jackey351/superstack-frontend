import React from 'react';
import DepositStatusIndicator from '../DepositModal/DepositStatusIndicator';
import WithdrawStatusIndicator from '../WithdrawToModal/WithdrawStatusIndicator';
import SwapStatusIndicator from '../SwapModal/SwapStatusIndicator';
import BankWithdrawStatusIndicator from '../WithdrawToModal/BankWithdrawStatusIndicator';
import WalletConnectStatusIndicator from '../WalletConnect/WalletConnectStatusIndicator';

const StatusIndicator = () => {
  return (
    <>
      <DepositStatusIndicator />
      <WithdrawStatusIndicator />
      <BankWithdrawStatusIndicator />
      <SwapStatusIndicator />
      <WalletConnectStatusIndicator />
    </>
  );
};

export default StatusIndicator;
