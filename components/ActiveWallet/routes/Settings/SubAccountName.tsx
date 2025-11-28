import React from 'react';
import { ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useIsExported } from '@/context/exported';
import { useActiveWallet } from '@/context/wallet';
import { useTranslations } from 'next-intl';
import CreateOrEditSubAccountModal from '@/app/subaccounts/CreateOrEditSubAccountModal';

const SubAccountName = () => {
  const t = useTranslations();
  const { wallet, hyperliquidSubAccounts } = useActiveWallet();
  const [isExported] = useIsExported();
  const subAccountName = hyperliquidSubAccounts.find(
    (subAccount) => subAccount.subAccountUser === wallet?.ethereumAddress,
  )?.name;

  if (!wallet?.isHyperliquidSubAccountEthereumAddress) {
    return null;
  }

  return (
    <CreateOrEditSubAccountModal
      initialName={subAccountName}
      subAccountAddress={wallet?.ethereumAddress}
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
          <span className="text-[15px] text-slate-50">
            {t('Sub Account Name')}
          </span>
          <div className="flex cursor-pointer items-center gap-1 text-[15px] text-slate-500">
            <span>{subAccountName}</span>
            <ChevronRight className="size-4" />
          </div>
        </div>
      }
    />
  );
};

export default SubAccountName;
