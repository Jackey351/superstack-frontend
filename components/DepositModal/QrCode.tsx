import { useActiveWallet, useWallet } from 'superstack-wallet-sdk';
import { Network } from 'superstack-wallet-sdk';
import { QRCode } from 'react-qrcode-logo';
import {
  useSelectedChain,
  useTargetChain,
  ChainType,
  getChainName,
  hyperunitAddressAtom,
  selectedTokenInfoAtom,
  NetworkV2,
  useNetworkV2,
} from './store';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import CopyIcon from '@/public/content_copy.svg';
import { toast } from 'sonner';
import copy from 'copy-to-clipboard';
import { Check } from 'lucide-react';
import { useAtom, useAtomValue } from 'jotai';
import { getForwardAddress } from '@/services/lighter';

export const QrCode = () => {
  const t = useTranslations();
  const [selectedChain] = useSelectedChain();
  const { wallet } = useActiveWallet();
  const { walletInfo } = useWallet();
  const evmForward1Address = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Ethereum && item.wallet_set === 'Forward-1',
  );
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  );
  const solanaAddress = wallet?.solanaAddress;
  const [copied, setCopied] = useState<boolean>(false);
  const [targetChain] = useTargetChain();
  const selectedToken = useAtomValue(selectedTokenInfoAtom);
  const [hyperunitAddress] = useAtom(hyperunitAddressAtom);
  const hyperunitToken =
    selectedToken?.type === 'hyperunit' ? selectedToken : undefined;
  const [networkV2] = useNetworkV2();
  const { solanaForwardAddress, evmForwardAddress } = getForwardAddress();

  const logoImage = useMemo(() => {
    switch (selectedChain) {
      case ChainType.SOLANA:
        return '/sol_black_bg.webp';
      case ChainType.HYPERCORE:
        return '/hyperliquid.webp';
      case ChainType.HYPEREVM:
        return '/hyperliquid.webp';
      case ChainType.ETHEREUM:
        return '/icon-ethereum.svg';
      case ChainType.ARBITRUM:
        return '/icon-arbitrum.svg';
      case ChainType.BASE:
        return '/icon-base.svg';
      case ChainType.BSC:
        return '/icon-bsc.svg';
    }
  }, [selectedChain]);

  const address = useMemo(() => {
    if (hyperunitToken) {
      return hyperunitAddress;
    }
    if (selectedChain === ChainType.SOLANA) {
      return targetChain === ChainType.SOLANA
        ? solanaAddress
        : hyperunitToken
          ? hyperunitAddress
          : networkV2 === NetworkV2.Lighter
            ? solanaForwardAddress
            : forward1SolanaAddress?.address;
    }
    return networkV2 === NetworkV2.Lighter
      ? evmForwardAddress
      : evmForward1Address?.address;
  }, [
    evmForward1Address?.address,
    forward1SolanaAddress?.address,
    hyperunitAddress,
    hyperunitToken,
    networkV2,
    selectedChain,
    solanaAddress,
    evmForwardAddress,
    solanaForwardAddress,
    targetChain,
  ]);

  const handleCopyAddress = async (address: string) => {
    copy(address);
    toast.success(t('Copied_to_clipboard'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center p-4">
      <QRCode
        value={address ?? ''}
        logoImage={logoImage}
        eyeRadius={0}
        size={165}
        qrStyle="squares"
        logoWidth={50}
        logoPadding={2}
        logoPaddingStyle="circle"
        bgColor="transparent"
        fgColor="#ffffff"
      />
      <div className="border-white-200 my-4 flex flex-col items-center gap-1 rounded-xl border bg-black/40 p-3 text-center">
        <div className="text-sm text-slate-50 opacity-50">
          {getChainName(selectedChain)} {t('address')}
        </div>
        <p className="px-10 text-sm break-all text-slate-50">{address}</p>
      </div>
      <div
        className="bg-brand-primary/15 hover:bg-brand-primary/20 flex cursor-pointer items-center gap-1 rounded-full px-4 py-1.5 transition-colors duration-200"
        onClick={() => handleCopyAddress(address ?? '')}
      >
        {copied ? (
          <Check className="text-brand-primary size-3.5" />
        ) : (
          <CopyIcon
            value={address ?? ''}
            className="text-brand-primary hover:text-brand-primary size-3.5 cursor-pointer transition-colors"
          />
        )}
        <span className="text-brand-primary text-sm font-medium">
          {t('Copy')}
        </span>
      </div>
    </div>
  );
};
