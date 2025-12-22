import React, { useEffect } from 'react';
import { useWalletConnectContext } from '../WalletConnect/context';
import WalletConnectRoutes from '../WalletConnect/Routes';
import { useActiveWallet } from '@/context/wallet';

const Login = ({ isInvited }: { isInvited: boolean }) => {
  const { isOpen } = useWalletConnectContext();
  const { connect } = useActiveWallet();

  useEffect(() => {
    if (!isInvited) {
      connect();
    }
  }, [isInvited, connect]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="flex w-[360px] flex-col items-center justify-center">
      <WalletConnectRoutes />
    </div>
  );
};

export default Login;
