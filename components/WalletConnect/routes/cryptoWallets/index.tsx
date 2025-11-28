'use client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { LoginType } from 'superstack-wallet-sdk';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useLoginWallets } from '../../useLoginWallets';
import { useNavigate } from 'react-router';
import { useTranslations } from 'next-intl';

const CryptoWallets = ({
  isBackup,
  isConnectWallet,
}: {
  isBackup?: boolean;
  isConnectWallet?: boolean;
}) => {
  const { walletOptions, handleWalletConnect, loginIng, selectedWalletName } =
    useLoginWallets(isBackup);
  const navigate = useNavigate();
  const t = useTranslations();
  return (
    <div
      className={cn('flex w-full flex-col items-center overflow-y-auto p-4')}
    >
      <div className="relative mb-5 flex w-full items-center justify-center gap-2">
        {!isBackup && (
          <div onClick={() => navigate('/')} className="absolute left-0">
            <ArrowLeft className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
          </div>
        )}
        <span>{isBackup ? 'Connect' : 'Crypto'} Wallets</span>
      </div>
      <div className="flex w-full flex-col gap-2">
        {walletOptions.map((option) => (
          <Button
            key={option.name}
            variant="secondary"
            className="group focus-visible:border-white-200 relative flex flex-[0_0_48px] items-center justify-start gap-3 rounded-lg px-4 py-0! text-base focus-visible:ring-0"
            onClick={() =>
              handleWalletConnect(option.name as LoginType, isConnectWallet)
            }
            disabled={option.uninstalled || loginIng}
          >
            {option.icon}
            {option.label}
            {option.uninstalled ? (
              <span className="ml-auto text-xs text-slate-500">
                {t('Not Installed')}
              </span>
            ) : loginIng && selectedWalletName === option.name ? (
              <Loader2 className="text-brand-primary absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin" />
            ) : (
              <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
            )}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default CryptoWallets;
