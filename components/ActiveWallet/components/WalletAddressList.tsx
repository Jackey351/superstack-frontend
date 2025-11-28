import React, { FC, useMemo, useState } from 'react';
import SolIcon from '@/components/SolIcon';
// import HyperliquidIcon from '@/components/HyperliquidIcon';
import copy from 'copy-to-clipboard';
import { Network, useActiveWallet, useWallet } from 'superstack-wallet-sdk';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

import CopyIcon from '@/public/content_copy.svg';
import {
  ChainType,
  getChainIcon,
  getChainName,
  useDepositStep,
  useSelectedChain,
  DepositStep,
  useTargetChain,
  useNetworkV2,
  NetworkV2,
} from '@/components/DepositModal/store';
import IconQrcode from '@/public/qr_code.svg';
import { getForwardAddress } from '@/services/lighter';

const WalletAddressList: FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { walletInfo } = useWallet();
  const [networkV2] = useNetworkV2();
  const evmForward1Address = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Ethereum && item.wallet_set === 'Forward-1',
  );
  const [copied, setCopied] = useState<boolean>(false);
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  );
  const [selectedChain] = useSelectedChain();
  const [, setDepositStep] = useDepositStep();
  const [targetChain] = useTargetChain();
  // const estimateBridgeTime = useEstimateBridgeTime();
  const { solanaForwardAddress, evmForwardAddress } = getForwardAddress();

  const handleCopyAddress = async (address: string) => {
    copy(address);
    toast.success(t('Copied_to_clipboard'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQrcode = async () => {
    setDepositStep(DepositStep.QRCODE);
  };
  const AddressToCopy = useMemo(() => {
    if (selectedChain === ChainType.SOLANA) {
      return {
        name: getChainName(ChainType.SOLANA, networkV2),
        address:
          networkV2 === NetworkV2.Lighter
            ? solanaForwardAddress
            : targetChain === ChainType.HYPERCORE ||
                targetChain === ChainType.HYPERCORE_SPOT
              ? forward1SolanaAddress?.address
              : wallet?.solanaAddress,
        icon: <SolIcon className="size-4" />,
      };
    } else {
      return {
        name: getChainName(selectedChain as ChainType, networkV2),
        address:
          networkV2 === NetworkV2.Lighter
            ? evmForwardAddress
            : evmForward1Address?.address,
        icon: getChainIcon(selectedChain as ChainType, networkV2),
      };
    }
  }, [
    selectedChain,
    networkV2,
    targetChain,
    solanaForwardAddress,
    forward1SolanaAddress?.address,
    wallet?.solanaAddress,
    evmForwardAddress,
    evmForward1Address?.address,
  ]);


  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <div className="text-sm text-slate-400">
        <div className="space-y-2">
          <div className="text-sm text-slate-50">{t('Direct Deposit')}</div>
          <div className="text-xs text-slate-400">
            {t('Send USDC to the')} {AddressToCopy?.name}{' '}
            {t(
              `address below and receive it in Superstack (${networkV2 === NetworkV2.Hypercore ? 'HyperCore' : 'Lighter network'})`,
            )}
          </div>
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-2 pt-2 text-sm">
        <div className="flex items-center gap-2">
          {AddressToCopy?.icon}
          <span className="text-[15px] font-normal">{AddressToCopy?.name}</span>
          {/* {estimateBridgeTime && (
              <p className="text-[13px] text-slate-500">
                <span style={{ verticalAlign: -2 }}>~</span>
                {estimateBridgeTime}sec
              </p>
            )} */}
        </div>
        <div className="ml-auto flex items-center gap-2 text-[15px] text-slate-400">
          <div className="group flex items-center gap-2">
            <span
              className="cursor-pointer text-slate-500 transition-colors group-hover:text-slate-50"
              onClick={() => handleCopyAddress(AddressToCopy?.address || '')}
            >
              {AddressToCopy?.address?.slice(0, 4)}...
              {AddressToCopy?.address?.slice(-4)}
            </span>
            {copied ? (
              <Check className="size-4 group-hover:text-slate-50" />
            ) : (
              <div
                onClick={() => handleCopyAddress(AddressToCopy?.address || '')}
              >
                <CopyIcon
                  value={AddressToCopy?.address ?? ''}
                  className="size-4 cursor-pointer text-slate-500 transition-colors group-hover:text-slate-50"
                />
              </div>
            )}
          </div>

          <IconQrcode
            className="size-4 cursor-pointer text-slate-500 transition-colors hover:text-slate-50"
            onClick={handleQrcode}
          />
        </div>
      </div>
      {/* <p className="text-xs text-slate-400">
        <span>
          {selectedChain === ChainType.SOLANA &&
          targetChain === ChainType.SOLANA ? (
            'You can send Solana coins to the address above'
          ) : (
            <>
              You can send <span className="text-brand-primary">USDC</span> to
              the address above to receive it in {getChainName(targetChain)}.
              Sending any other token may result in permanent loss.
            </>
          )}
        </span>
      </p> */}
    </div>
  );
};

export default WalletAddressList;
