import React, { FC, useCallback, useEffect, useState } from 'react';
import { Drawer } from '../ui/drawer';
import WalletContent from './WalletContent';
import { useActiveWallet } from '@/context/wallet';
import { useConnect } from 'superstack-wallet-sdk';
import { ActiveWalletProvider } from './context';

const WalletDrawer: FC<{
  trigger: React.ReactNode;
  initialPath?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ trigger, initialPath, open, onOpenChange }) => {
  const { wallet } = useActiveWallet();
  const { connect } = useConnect();
  const [drawerAnimationEnded, setDrawerAnimationEnded] = useState(false);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        if (wallet?.solanaAddress) {
          onOpenChange(true);
        } else {
          connect();
        }
      } else {
        onOpenChange(false);
        setDrawerAnimationEnded(false);
      }
    },
    [connect, wallet?.solanaAddress, onOpenChange],
  );

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setDrawerAnimationEnded(true);
      }, 500);
    }
  }, [open]);
  useEffect(() => {
    const handleWalletDisconnected = () => {
      onOpenChange(false);
      setDrawerAnimationEnded(false);
    };

    window.addEventListener('wallet-disconnected', handleWalletDisconnected);

    return () => {
      window.removeEventListener(
        'wallet-disconnected',
        handleWalletDisconnected,
      );
    };
  }, [onOpenChange]);
  useEffect(() => {
    const handleWalletClose = () => {
      onOpenChange(false);
      setDrawerAnimationEnded(false);
    };

    window.addEventListener('wallet-close', handleWalletClose);

    return () => {
      window.removeEventListener('wallet-close', handleWalletClose);
    };
  }, [onOpenChange]);

  return (
    <ActiveWalletProvider drawerAnimationEnded={drawerAnimationEnded}>
      <Drawer
        handleOnly
        // Prevent the keyboard from failing to push the dialog up when a drawer and a dialog are open simultaneously on mobile.
        repositionInputs={false}
        open={open}
        onOpenChange={handleOpenChange}
        direction="right"
      >
        {trigger}
        <WalletContent initialPath={initialPath} />
      </Drawer>
    </ActiveWalletProvider>
  );
};

export default WalletDrawer;
