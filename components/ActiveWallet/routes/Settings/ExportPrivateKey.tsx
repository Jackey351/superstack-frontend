import { ChevronRight } from 'lucide-react';
import React from 'react';
import ExportPrivateKeyModal from './ExportPrivateKeyModal';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';

const ExportPrivateKey = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();

  if (wallet?.isHyperliquidVaultEthereumAddress) {
    return null;
  }

  return (
    <ExportPrivateKeyModal
      trigger={
        <div className="hover:bg-white-200 flex h-14 cursor-pointer items-center justify-between px-4">
          <span className="text-[15px] text-slate-50">
            {t('Export Private Key')}
          </span>
          <div className="flex cursor-pointer items-center gap-1 text-[15px] text-slate-500">
            <ChevronRight className="size-4" />
          </div>
        </div>
      }
    />
  );
};

export default ExportPrivateKey;
