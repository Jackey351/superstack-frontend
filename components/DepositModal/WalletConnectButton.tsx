import { FC, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Loader2 } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import {
  DepositStep,
  useDepositStep,
  useConnectedWalletType,
  WalletType,
  useSelectedChain,
  ChainType,
} from './store';
import { Connector, useAccount, useConnect } from 'wagmi';
import {
  useWallet as useSolanaWallet,
  Wallet,
} from '@solana/wallet-adapter-react';
import { toast } from 'sonner';
import { getEvmChainId } from './use-deposit/utils';
import { useTranslations } from 'next-intl';

export interface WalletConnectButtonProps {
  id: string;
  name: string;
  icon: React.ReactNode;
  chain: ChainType;
  walletType: WalletType;
  installed: boolean;
}

export const WalletConnectButton: FC<WalletConnectButtonProps> = ({
  id,
  name,
  icon,
  chain,
  walletType,
  installed,
}) => {
  const { address } = useAccount();
  const { connectors, connect } = useConnect();
  const { select, wallets } = useSolanaWallet();
  const [loading, setLoading] = useState(false);
  const t = useTranslations();
  const [, setConnectedWalletType] = useConnectedWalletType();
  const [currentStep, setDepositStep] = useDepositStep();
  const [selectedChain] = useSelectedChain();

  const evmChainId = useMemo(() => {
    return getEvmChainId(selectedChain);
  }, [selectedChain]);

  const currentConnector = useMemo(() => {
    if (chain === ChainType.SOLANA) {
      return wallets.find((wallet) => wallet.adapter.name === id);
    } else {
      return connectors.find((connector) => connector.name === id);
    }
  }, [chain, wallets, id, connectors]);

  const handleConnect = async () => {
    if (chain === ChainType.SOLANA) {
      try {
        setLoading(true);
        setConnectedWalletType(walletType);
        if (currentConnector) {
          select((currentConnector as Wallet).adapter.name);
          await new Promise((resolve) => setTimeout(resolve, 500));
          await (currentConnector as Wallet).adapter.connect();
          setTimeout(() => {
            setDepositStep(DepositStep.DEPOSIT);
          }, 500);
        } else {
          toast.warning(`${name} not found`);
        }
      } catch (error) {
        console.error('Failed to connect to OKX Wallet:', error);
        return null;
      } finally {
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);

        await connect({
          connector: currentConnector as Connector,
          chainId: evmChainId,
        });
      } catch (error) {
        console.error('Failed to connect to EVM Wallet:', error);
        return null;
      } finally {
        setLoading(false);
      }
    }
  };

  const notInstalled = !installed;

  useEffect(() => {
    if (
      address &&
      selectedChain !== ChainType.SOLANA &&
      currentStep !== DepositStep.DEPOSIT
    ) {
      setDepositStep(DepositStep.DEPOSIT);
    }
  }, [address, selectedChain, currentStep, setDepositStep]);

  return (
    <Button
      key={id}
      variant="ghost"
      className={cn(
        'group bg-white-300 border-white-100 relative flex h-12 w-full items-center justify-between rounded-xl border px-3 hover:bg-white/8',
        notInstalled && 'opacity-50',
      )}
      onClick={handleConnect}
      disabled={loading}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-base text-slate-50">{name}</span>
      </div>
      {notInstalled ? (
        <span className="text-xs text-slate-500">{t('Not Installed')}</span>
      ) : (
        <div className="flex items-center gap-2">
          {/* <div className="flex gap-1">{wallet.chainIcons}</div> */}
          {loading ? (
            <Loader2 className="text-brand-primary absolute top-1/2 right-3 size-5 -translate-y-1/2 animate-spin" />
          ) : (
            <ArrowRight className="text-brand-primary absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
          )}
        </div>
      )}
    </Button>
  );
};
