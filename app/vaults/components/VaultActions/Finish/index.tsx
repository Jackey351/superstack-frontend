import React from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { useVaultActionsContext } from '../context';
import SuccessIcon from '@/public/how_to_switch_to_vault_account.webp';
import Image from 'next/image';

const Finish = () => {
  const { setIsOpen } = useVaultActionsContext();
  const t = useTranslations();

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-3 pt-2 pb-5">
      <div className="flex flex-col items-center justify-center">
        <Image
          src={SuccessIcon}
          alt="how to switch to vault account"
          width={178}
          height={143}
        />
        <div className="mx-8 mt-6 flex gap-1 text-center text-xs text-slate-50">
          <span>{t('vault_created_info')}</span>
        </div>
        <Button
          className="mt-6 w-full rounded-full"
          size="lg"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setIsOpen(false);
          }}
        >
          {t('I Understand')}
        </Button>
      </div>
    </div>
  );
};

export default Finish;
