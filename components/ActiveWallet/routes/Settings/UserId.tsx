import { useActiveWallet as useCliqueWalletActiveWallet } from 'superstack-wallet-sdk';
import { useTranslations } from 'next-intl';
import CopyIcon from '@/components/CopyIcon';

export const UserId = () => {
  const t = useTranslations();
  const { wallet: cliqueWallet } = useCliqueWalletActiveWallet();

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <span className="text-[15px] text-slate-50">{t('User ID')}</span>
      <div className="group flex items-center gap-1 text-[15px] text-slate-500">
        <CopyIcon
          value={cliqueWallet?.id ?? ''}
          displayText={`${cliqueWallet?.id?.slice(0, 8)}...${cliqueWallet?.id?.slice(-6)}`}
          textClassName="text-[15px] text-slate-500 group-hover:text-slate-50 transition-all duration-200 cursor-pointer"
          iconClassName="text-slate-500 group-hover:text-slate-50"
          className="text-slate-500 group-hover:text-slate-50"
        />
      </div>
    </div>
  );
};
