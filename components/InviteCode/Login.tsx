import React, { useEffect } from 'react';
import { useWalletConnectContext } from '../WalletConnect/context';
import WalletConnectRoutes from '../WalletConnect/Routes';

const Login = ({ isInvited }: { isInvited: boolean }) => {
  const { isOpen, setIsOpen } = useWalletConnectContext();

  useEffect(() => {
    if (!isInvited) {
      console.log(34535);
      setIsOpen(true);
    }
  }, [isInvited, setIsOpen]);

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
