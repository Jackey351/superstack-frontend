'use client';

import React, { FC, useCallback, useMemo, useState } from 'react';
import {
  selectedTokenInfoAtom,
  useActiveWalletAddress,
  useConnectedWalletType,
  useDepositStep,
  useMetamaskAddress,
  useSelectedChain,
  useTargetChain,
  WalletType,
  ChainType,
  DepositStep,
} from './store';
import WalletAddressList from '../ActiveWallet/components/WalletAddressList';
import HyperunitAddress from '../ActiveWallet/components/HyperunitAddress';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
import copy from 'copy-to-clipboard';
import { SelectChain } from './select-chain/SelectChain';
import HyperliquidIcon from '../HyperliquidIcon';
import { Network, useActiveWallet, useWallet } from 'superstack-wallet-sdk';
import CopyIcon from '@/components/CopyIcon';
import { useTranslations } from 'next-intl';
import SolanaWalletSelector, {
  SolanaWalletType,
} from '@/components/common/wallets/SolanaWalletSelector';
import EvmWalletSelector, {
  EvmWalletType,
} from '@/components/common/wallets/EvmWalletSelector';
import { useAtomValue } from 'jotai';
const WalletSelection: FC = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const [selectedChain] = useSelectedChain();
  const [, setConnectedWalletType] = useConnectedWalletType();
  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const [targetChain, setTargetChain] = useTargetChain();
  const { walletInfo } = useWallet();
  const [, setMetamaskAddress] = useMetamaskAddress();
  const [, setActiveWalletAddress] = useActiveWalletAddress();
  const [, setDepositStep] = useDepositStep();

  const evmForward1Address = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Ethereum && item.wallet_set === 'Forward-1',
  );
  const isEvmChain = [
    ChainType.ETHEREUM,
    ChainType.ARBITRUM,
    ChainType.BASE,
    ChainType.BSC,
    ChainType.HYPEREVM,
    ChainType.AVALANCHE,
  ].includes(selectedChain as ChainType);

  const mapSolanaWalletType = useCallback((type: SolanaWalletType) => {
    switch (type) {
      case 'okx':
        return WalletType.OKX;
      case 'metamask':
        return WalletType.METAMASK;
      case 'phantom':
      default:
        return WalletType.PHANTOM;
    }
  }, []);

  const mapEvmWalletType = useCallback((type: EvmWalletType) => {
    switch (type) {
      case 'okx':
        return WalletType.OKX;
      case 'rabby':
        return WalletType.RABBY;
      case 'coinbase':
        return WalletType.COINBASE;
      case 'metamask':
      default:
        return WalletType.METAMASK;
    }
  }, []);

  const handleSolanaSelect = useCallback(
    (walletType: SolanaWalletType) => {
      setConnectedWalletType(mapSolanaWalletType(walletType));
    },
    [mapSolanaWalletType, setConnectedWalletType],
  );

  const handleSolanaSuccess = useCallback(
    ({
      walletType,
      address,
    }: {
      walletType: SolanaWalletType;
      address: string;
    }) => {
      setConnectedWalletType(mapSolanaWalletType(walletType));
      setMetamaskAddress(address);
      setActiveWalletAddress(address);
      setDepositStep(DepositStep.DEPOSIT);
    },
    [
      mapSolanaWalletType,
      setActiveWalletAddress,
      setConnectedWalletType,
      setDepositStep,
      setMetamaskAddress,
    ],
  );

  const handleSolanaError = useCallback(
    ({
      walletType,
      error,
    }: {
      walletType: SolanaWalletType;
      error: unknown;
    }) => {
      console.error(`Failed to connect to ${walletType} wallet:`, error);
      toast.error('Failed to connect to wallet');
    },
    [],
  );

  const handleEvmSelect = useCallback(
    (walletType: EvmWalletType) => {
      setConnectedWalletType(mapEvmWalletType(walletType));
    },
    [mapEvmWalletType, setConnectedWalletType],
  );

  const handleEvmSuccess = useCallback(
    ({
      walletType,
      address,
    }: {
      walletType: EvmWalletType;
      address: string;
    }) => {
      setConnectedWalletType(mapEvmWalletType(walletType));
      setActiveWalletAddress(address);
      setMetamaskAddress(address);
      setDepositStep(DepositStep.DEPOSIT);
    },
    [
      mapEvmWalletType,
      setActiveWalletAddress,
      setConnectedWalletType,
      setDepositStep,
      setMetamaskAddress,
    ],
  );

  const handleEvmError = useCallback(
    ({ walletType, error }: { walletType: EvmWalletType; error: unknown }) => {
      console.error(`Failed to connect to ${walletType} wallet:`, error);
      toast.error('Failed to connect to wallet');
    },
    [],
  );

  const handleCopyAddress = (address: string) => {
    copy(address);
    toast.success(t('Copied_to_clipboard'));
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const hyperCoreDepositAddress = useMemo(() => {
    if (targetChain === ChainType.SOLANA) {
      return evmForward1Address?.address;
    }
    return wallet?.ethereumAddress;
  }, [targetChain, evmForward1Address, wallet?.ethereumAddress]);

  const selectedToken = useAtomValue(selectedTokenInfoAtom);

  const HyperCoreAddressCopy = () => (
    <div className="flex h-[240px] w-full">
      {targetChain === ChainType.SOLANA ? (
        <div className="flex flex-col gap-2 text-xs text-slate-400">
          <p>{t('hypercore_solana_deposit_go_live_soon')}</p>
          {/* TODO: add translation */}
          <p>
            For now, you can deposit to your{' '}
            <span
              className="text-blue cursor-pointer"
              onClick={() => {
                setTargetChain(ChainType.HYPERCORE);
              }}
            >
              Hypercore address
            </span>{' '}
            on Superstack and use{' '}
            <span
              className="text-blue cursor-pointer"
              onClick={() => {
                window.dispatchEvent(new Event('close-deposit-modal'));
                window.dispatchEvent(new Event('open-swap-modal'));
              }}
            >
              Swap
            </span>{' '}
            to convert it into USDC on Solana
          </p>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HyperliquidIcon className="size-4" />
              <span className="text-[15px] text-slate-50">HyperCore</span>
            </div>

            <div className="group flex items-center gap-2">
              <span
                className="cursor-pointer text-slate-500 group-hover:text-slate-50"
                onClick={() => handleCopyAddress(hyperCoreDepositAddress || '')}
              >
                {hyperCoreDepositAddress?.slice(0, 4)}...
                {hyperCoreDepositAddress?.slice(-4)}
              </span>
              {copiedAddress ? (
                <Check className="size-4 text-slate-500 group-hover:text-slate-50" />
              ) : (
                <CopyIcon
                  value={hyperCoreDepositAddress || ''}
                  className="size-4 cursor-pointer text-slate-500 group-hover:text-slate-50"
                />
              )}
            </div>
          </div>
          <p className="text-xs text-slate-400">
            {t('Send_Hypercore_Coin_To_Address')}
          </p>
        </div>
      )}
    </div>
  );

  const getWalletOptions = () => {
    if (selectedChain === ChainType.HYPERCORE) {
      return <HyperCoreAddressCopy />;
    }
    if (!selectedToken) return null;

    if (selectedToken.type === 'hyperunit') {
      return <HyperunitAddress />;
    }

    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          {selectedChain === ChainType.SOLANA ? (
            <SolanaWalletSelector
              onSelect={handleSolanaSelect}
              onConnectSuccess={handleSolanaSuccess}
              onConnectError={handleSolanaError}
            />
          ) : isEvmChain ? (
            <EvmWalletSelector
              onSelect={handleEvmSelect}
              onConnectSuccess={handleEvmSuccess}
              onConnectError={handleEvmError}
            />
          ) : null}
        </div>

        {selectedToken.type === 'hypercore' && (
          <>
            <div className="bg-white-100-gradient mx-auto mt-auto h-[1px] w-full" />
            <WalletAddressList />
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <SelectChain />
      <div className="bg-white-100-gradient h-[1px] w-full"></div>
      {/* Wallet Options */}
      {getWalletOptions()}
    </div>
  );
};

export default WalletSelection;
