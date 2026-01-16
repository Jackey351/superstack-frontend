import { useActiveWallet } from '@/context/wallet';
import { useTranslations } from 'next-intl';
import CopyIcon from '@/components/CopyIcon';

export const UserId = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();

  return (
    <div className="flex h-14 items-center justify-between px-4">
      <span className="text-[15px] text-slate-50">{t('User ID')}</span>
      <div className="group flex items-center gap-1 text-[15px] text-slate-500">
        <CopyIcon
          value={wallet?.userId ?? ''}
          displayText={`${wallet?.userId?.slice(0, 8)}...${wallet?.userId?.slice(-6)}`}
          textClassName="text-[15px] text-slate-500 group-hover:text-slate-50 transition-all duration-200 cursor-pointer"
          iconClassName="text-slate-500 group-hover:text-slate-50"
          className="text-slate-500 group-hover:text-slate-50"
          toastMessage={`${wallet?.userId?.slice(0, 6)}...${wallet?.userId?.slice(-4)} copied`}
        />
      </div>
    </div>
  );
};
