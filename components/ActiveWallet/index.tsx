'use client';

import React, { FC, useCallback, useEffect, useState } from 'react';
import {
  useActiveWallet as useCliqueWalletActiveWallet,
  useConnect,
} from 'superstack-wallet-sdk';
import { cn } from '@/lib/utils';
import WalletDrawer from './WalletDrawer';
import WalletAvatar from './components/WalletAvatar';
import { Button } from '../ui/button';
import { LogOut } from 'lucide-react';
import {
  hyperEvmTransferService,
  hypeSwapV3Service,
} from '@/services/hyperevm';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useMisc } from '@/hooks/use-misc';
import { useVault } from '@/hooks/use-vault';
import { useActiveWallet } from '@/context/wallet';
import VaultIcon from '@/public/vault.svg';
import SubAccountIcon from '@/public/person.svg';
import AccountSelector from '../AccountSelector';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';
import {
  KEYBOARD_SHORTCUTS,
  matchesShortcut,
  isInputElement,
} from '@/lib/keyboard-shortcuts';
import { hyperliquidService } from '@/services/hyperliquid';
import { evmWalletService } from '@/services/evm';

const ActiveWallet: FC<{
  className?: string;
}> = ({ className }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { disconnect } = useConnect();
  const { wallet: cliqueWallet } = useCliqueWalletActiveWallet();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const {
    vault: { userLeadingVaults },
  } = useVault();
  const { accountName } = useMisc();
  const { publicKey, disconnect: disconnectSolana } = useSolanaWallet();
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const hasMultipleAccounts =
    userLeadingVaults.data.length > 0 || hyperliquidSubAccounts.length > 0;

  const handleMouseEnter = useCallback(() => {
    if (!hasMultipleAccounts) return;
    setAccountSelectorOpen(true);
  }, [hasMultipleAccounts]);
  const handleMouseLeave = useCallback(() => {
    setAccountSelectorOpen(false);
  }, []);
  const handleOpenDrawer = useCallback(() => {
    setAccountSelectorOpen(false);
    setDrawerOpen(true);
  }, []);

  const handleDisconnect = useCallback(() => {
    disconnect();
    if (publicKey) {
      disconnectSolana();
    }
    window.dispatchEvent(new Event('wallet-disconnected'));
    hypeSwapV3Service.setWallet(undefined);
    hyperEvmTransferService.setWallet(undefined);
    hyperliquidService.orders.setWallet(undefined);
    evmWalletService.setWallet(undefined);
    localStorage.removeItem('userId');
  }, [disconnect, disconnectSolana, publicKey]);

  useEffect(() => {
    hypeSwapV3Service.setWallet(cliqueWallet ?? undefined);
    hyperEvmTransferService.setWallet(cliqueWallet ?? undefined);
    hyperliquidService.orders.setWallet(cliqueWallet ?? undefined);
    evmWalletService.setWallet(cliqueWallet ?? undefined);
  }, [cliqueWallet]);

  useEffect(() => {
    window.addEventListener('session-expired', () => {
      handleDisconnect();
    });
  }, [handleDisconnect]);

  // / to toggle profile drawer (only when not in input)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, KEYBOARD_SHORTCUTS.PROFILE)) {
        if (isInputElement(event.target)) return;
        event.preventDefault();
        setDrawerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!wallet?.solanaAddress) {
    return null;
  }

  const trigger = (
    <Button
      variant="secondary"
      className={cn(
        'flex h-9 w-9 items-center justify-center gap-2 rounded-md px-0 py-1 md:h-8 md:w-auto md:px-2.5',
        className,
      )}
      onClick={handleOpenDrawer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {wallet?.isHyperliquidVaultEthereumAddress ? (
        <VaultIcon className="size-4" />
      ) : wallet?.isHyperliquidSubAccountEthereumAddress ? (
        <SubAccountIcon className="size-3 text-slate-500" />
      ) : (
        <WalletAvatar />
      )}
      <span className="hidden text-[15px] font-medium md:block">
        {wallet?.isHyperliquidVaultEthereumAddress
          ? userLeadingVaults.data.find(
              (vault) => vault.address === wallet?.ethereumAddress,
            )?.name
          : wallet?.isHyperliquidSubAccountEthereumAddress
            ? hyperliquidSubAccounts.find(
                (subAccount) =>
                  subAccount.subAccountUser === wallet?.ethereumAddress,
              )?.name
            : accountName}
      </span>
      <KeyboardShortcutBadge
        shortcutKey="PROFILE"
        className="hidden scale-80 md:flex"
      />
      {hasMultipleAccounts && (
        <AccountSelector
          showWalletTrigger
          showAddress
          showCheck={false}
          onClickWalletTrigger={handleOpenDrawer}
          open={accountSelectorOpen}
          onOpenChange={setAccountSelectorOpen}
        />
      )}
    </Button>
  );

  return (
    <div className="flex items-center gap-2">
      <WalletDrawer
        trigger={trigger}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 rounded-md px-2 text-slate-400 hover:bg-red-100/10! hover:text-red-100 md:h-8 md:w-8"
        onClick={handleDisconnect}
      >
        <LogOut className="size-4" />
      </Button>
    </div>
  );
};

export default ActiveWallet;
