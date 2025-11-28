'use client';

import React, { FC, useEffect } from 'react';
import {
  useActiveWallet,
  useWalletStatus,
  useWalletBackup,
} from 'superstack-wallet-sdk';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '../ui/button';
import WalletConnectRoutes from './Routes';
import { useWalletConnectContext } from './context';
import { useTranslations } from 'next-intl';
import { useAccount } from 'wagmi';
import { useAtom } from 'jotai';
import { phantomEVMAddressAtom } from './useLoginWallets';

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
  const { isOpen, setIsOpen } = useWalletConnectContext();
  const { wallet } = useActiveWallet();
  const { wallet: walletBackup } = useWalletBackup();
  const { address } = useAccount();
  const [phantomEVMAddress] = useAtom(phantomEVMAddressAtom);
  const { isInitialized } = useWalletStatus();
  // const { connect } = useConnect();
  const t = useTranslations();

  useEffect(() => {
    if (
      isInitialized &&
      !wallet?.solanaAddress &&
      !isBackup &&
      !isConnectWallet
    ) {
      setIsOpen(true);
    }
  }, [
    isInitialized,
    wallet?.solanaAddress,
    isBackup,
    isConnectWallet,
    setIsOpen,
  ]);

  useEffect(() => {
    if (walletBackup?.solanaAddress && isBackup) {
      setIsOpen(false);
    }
  }, [isInitialized, walletBackup?.solanaAddress, isBackup, setIsOpen]);

  useEffect(() => {
    if ((address || phantomEVMAddress) && isConnectWallet) {
      setIsOpen(false);
    }
  }, [address, phantomEVMAddress, isConnectWallet, setIsOpen]);

  // if (wallet?.solanaAddress) {
  //   return null;
  // }

  return (
    <>
      {showSignInButton && (
        <Button
          className="h-9 rounded-md px-3 py-0 text-[15px] font-medium md:h-8"
          onClick={() => {
            // connect();
            setIsOpen(true);
          }}
        >
          {t(signInButtonText ?? 'Sign In')}
        </Button>
      )}
      <Dialog
        open={isOpen}
        //  onOpenChange={setIsOpen}
        {...((isBackup || isConnectWallet) && { onOpenChange: setIsOpen })}
      >
        <DialogContent
          className="bg-white-100-gradient border-white-200 h-auto w-full p-0 backdrop-blur-[50px] md:w-[360px] [&>button]:hidden"
          overlayclassname="bg-black/25 backdrop-blur-[2px]"
        >
          <DialogHeader className="hidden">
            <DialogTitle>Connect Wallet</DialogTitle>
            <DialogDescription>Connect Wallet</DialogDescription>
          </DialogHeader>
          <WalletConnectRoutes
            isBackup={isBackup}
            isConnectWallet={isConnectWallet}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WalletConnect;
