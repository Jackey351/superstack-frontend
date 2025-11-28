'use client';

import React, { FC } from 'react';
import WalletConnectDialog from './WalletConnectDialog';

const WalletConnect: FC<{
  showSignInButton?: boolean;
  signInButtonText?: string;
  isBackup?: boolean;
  isConnectWallet?: boolean;
}> = ({
  showSignInButton = true,
  signInButtonText,
  isBackup,
  isConnectWallet,
}) => {
  return (
    <WalletConnectDialog
      showSignInButton={showSignInButton}
      signInButtonText={signInButtonText}
      isBackup={isBackup}
      isConnectWallet={isConnectWallet}
    />
  );
};

export default WalletConnect;
