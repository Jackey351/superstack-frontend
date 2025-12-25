'use client';

import React, { FC } from 'react';
import WalletConnectDialog from './WalletConnectDialog';

const WalletConnect: FC<{
  showSignInButton?: boolean;
  signInButtonText?: string;
  isConnectWallet?: boolean;
}> = ({ showSignInButton = true, signInButtonText, isConnectWallet }) => {
  return (
    <WalletConnectDialog
      showSignInButton={showSignInButton}
      signInButtonText={signInButtonText}
      isConnectWallet={isConnectWallet}
    />
  );
};

export default WalletConnect;
