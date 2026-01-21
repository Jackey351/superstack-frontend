import React from 'react';
import UpdateNameModal from './UpdateNameModal';
import { ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useIsExported } from '@/context/exported';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';

const AccountName = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const [isExported] = useIsExported();

  return (
    <UpdateNameModal
      trigger={
        <div
          className="hover:bg-white-200 flex h-14 cursor-pointer items-center justify-between px-4"
          onClick={(event) => {
            if (isExported) {
              event.stopPropagation();
              event.preventDefault();
              toast.warning(t('restricted_from_export'));
              return;
            }
          }}
        >
          <span className="text-[15px] text-slate-50">{t('Account Name')}</span>
          <div className="flex cursor-pointer items-center gap-1 text-[15px] text-slate-500">
            <span>{wallet?.mainAccountName}</span>
            <ChevronRight className="size-4" />
          </div>
        </div>
      }
    />
  );
};

export default AccountName;
