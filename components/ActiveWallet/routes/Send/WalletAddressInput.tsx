import {
  NetworkType,
  useSelectNetworkType,
  WalletType,
} from '@/components/WithdrawToModal/store';
import { useMemo } from 'react';
import IconPhantom from '@/public/icon-phantom.svg';
import IconMetamask from '@/public/icon-metamask.svg';
import IconOKX from '@/public/icon-okx-wallet.svg';
import IconRabby from '@/public/icon-rabby.svg';
import IconCoinbase from '@/public/icon-coinbase.svg';
import { useTranslations } from 'next-intl';
import SolIcon from '@/components/SolIcon';
import IconArbitrum from '@/public/icon-arbitrum.svg';
import IconBase from '@/public/icon-base.svg';
import IconBSC from '@/public/icon-bsc.svg';
import IconEthereum from '@/public/icon-ethereum.svg';
import IconBitcoin from '@/public/icon-bitcoin.svg';
import HyperliquidIcon from '@/components/HyperliquidIcon';

export interface IProps {
  walletType?: WalletType;
  address: string;
}

const options = [
  {
    id: NetworkType.SOLANA,
    name: 'Solana',
    icon: <SolIcon className="size-4" />,
  },
  {
    id: NetworkType.HYPERLIQUID,
    name: 'HyperCore',
    icon: <HyperliquidIcon className="size-4" />,
  },
  {
    id: NetworkType.HYPEREVM,
    name: 'HyperEVM',
    icon: <HyperliquidIcon className="size-4" />,
  },
  {
    id: NetworkType.BITCOIN,
    name: 'Bitcoin',
    icon: <IconBitcoin className="size-4" />,
  },
  {
    id: NetworkType.ETHEREUM,
    name: 'Ethereum',
    icon: <IconEthereum className="size-4" />,
  },
  {
    id: NetworkType.ARBITRUM,
    name: 'Arbitrum',
    icon: <IconArbitrum className="size-4" />,
  },
  {
    id: NetworkType.BASE,
    name: 'Base',
    icon: <IconBase className="size-4" />,
  },
  {
    id: NetworkType.BSC,
    name: 'BSC',
    icon: <IconBSC className="size-4" />,
  },
];

export const WalletAddressInput = ({ walletType, address }: IProps) => {
  const t = useTranslations();
  const [networkType] = useSelectNetworkType();

  const selectedChain = options.find((option) => option.id === networkType);
  const walletIcon = useMemo(() => {
    switch (walletType) {
      case WalletType.PHANTOM:
        return <IconPhantom className="size-5 rounded-full" />;
      case WalletType.METAMASK:
        return <IconMetamask className="size-5 rounded-full" />;
      case WalletType.OKX:
        return <IconOKX className="size-5 rounded-full" />;
      case WalletType.RABBY:
        return <IconRabby className="size-5 rounded-full" />;
      case WalletType.COINBASE:
        return <IconCoinbase className="size-5 rounded-full" />;
      default:
        return;
    }
  }, [walletType]);

  const handleChangeWallet = () => {
    dispatchEvent(new Event('change-withdraw-wallet'));
  };

  return (
    // <div className="border-white-200 focus-visible:border-dark-700 bg-dark-950 relative mt-4 flex h-13 w-full items-center gap-2 rounded-md border px-4">
    //   {walletIcon}
    //   <span className="text-white">
    //     {address.slice(0, 5)}...{address.slice(-5)}
    //   </span>
    // </div>
    <div className="flex items-center gap-2 pt-4">
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <label className="">{t('Receiver')}</label>
        </div>

        <div className="border-white-100 flex h-12 items-center gap-2 rounded-lg border bg-black/40 p-3">
          {selectedChain?.icon}
          <div className="flex-1">
            <span className="text-sm text-slate-50">
              <span>{selectedChain?.name}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex h-4 cursor-pointer items-center justify-end">
          <span
            className="text-brand-primary bg-brand-primary/10 rounded-md px-2 py-0.5 text-xs hover:opacity-80"
            onClick={handleChangeWallet}
          >
            {t('Change')}
          </span>
        </div>
        <div className="border-white-100 flex h-12 items-center gap-2 rounded-lg border bg-black/40 p-3">
          {walletIcon}
          <div className="flex-1">
            <span className="text-sm text-slate-50">
              {address.slice(0, 5)}...{address.slice(-5)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
