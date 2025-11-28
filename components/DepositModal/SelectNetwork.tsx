import React, { useCallback, useState } from 'react';

import SolIcon from '@/components/SolIcon';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ChainType,
  DepositStep,
  WalletType,
  useActiveWalletAddress,
  useConnectedWalletType,
  useDepositStep,
  useMetamaskAddress,
  useSelectedChain,
} from './store';
import SolanaWalletSelector, {
  SolanaWalletType,
} from '@/components/common/wallets/SolanaWalletSelector';
import EvmWalletSelector, {
  EvmWalletType,
} from '@/components/common/wallets/EvmWalletSelector';
import { toast } from 'sonner';

const Networks = [
  {
    name: 'Solana',
    value: ChainType.SOLANA,
    icon: <SolIcon className="size-5" />,
  },
  // Future networks can be added here.
];

const mapSolanaWalletType = (type: SolanaWalletType): WalletType => {
  switch (type) {
    case 'okx':
      return WalletType.OKX;
    case 'metamask':
      return WalletType.METAMASK;
    case 'phantom':
    default:
      return WalletType.PHANTOM;
  }
};

const mapEvmWalletType = (type: EvmWalletType): WalletType => {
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
};

export const SelectNetwork = () => {
  const [, setSelectedChain] = useSelectedChain();
  const [, setConnectedWalletType] = useConnectedWalletType();
  const [, setMetamaskAddress] = useMetamaskAddress();
  const [, setActiveWalletAddress] = useActiveWalletAddress();
  const [, setDepositStep] = useDepositStep();

  const [selectedNetwork, setSelectedNetwork] = useState<ChainType>(
    ChainType.SOLANA,
  );
  const [isConnecting, setIsConnecting] = useState(false);

  const handleSelectNetwork = useCallback(
    (network: ChainType) => {
      setSelectedNetwork(network);
      setSelectedChain(network);
      setIsConnecting(false);
    },
    [setSelectedChain],
  );

  const handleSolanaSelect = useCallback(
    (walletType: SolanaWalletType) => {
      setConnectedWalletType(mapSolanaWalletType(walletType));
      setIsConnecting(true);
    },
    [setConnectedWalletType],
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
      setIsConnecting(false);
    },
    [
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
      setIsConnecting(false);
    },
    [],
  );

  const handleEvmSelect = useCallback(
    (walletType: EvmWalletType) => {
      setConnectedWalletType(mapEvmWalletType(walletType));
      setIsConnecting(true);
    },
    [setConnectedWalletType],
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
      setIsConnecting(false);
    },
    [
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
      setIsConnecting(false);
    },
    [],
  );

  return (
    <div className="flex h-[300px] flex-col gap-2 overflow-y-auto px-5">
      {Networks.map((network) => (
        <Button
          key={network.name}
          variant="ghost"
          className="group bg-dark-800 hover:bg-dark-700 relative flex h-12 w-full items-center justify-between rounded-lg px-3"
          onClick={() => handleSelectNetwork(network.value)}
          disabled={isConnecting}
        >
          <div className="flex items-center gap-3">
            {network.icon}
            <span className="text-base text-slate-50">{network.name}</span>
          </div>
          <ArrowRight className="text-brand-primary absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
        </Button>
      ))}

      {selectedNetwork === ChainType.SOLANA ? (
        <div className="mt-4 flex flex-col gap-2">
          <SolanaWalletSelector
            disabled={isConnecting}
            onSelect={handleSolanaSelect}
            onConnectSuccess={handleSolanaSuccess}
            onConnectError={handleSolanaError}
          />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          <EvmWalletSelector
            disabled={isConnecting}
            onSelect={handleEvmSelect}
            onConnectSuccess={handleEvmSuccess}
            onConnectError={handleEvmError}
          />
        </div>
      )}
    </div>
  );
};

export default SelectNetwork;
