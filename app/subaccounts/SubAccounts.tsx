'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import CreateOrEditSubAccountModal from './CreateOrEditSubAccountModal';
import AccountTable from './AccountTable';

const SubAccounts = () => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        'gap-5 px-4 pt-4 pb-4',
        'max-w-[1320px]',
        'h-full md:flex-1',
      )}
    >
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{t('Sub Accounts')}</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <CreateOrEditSubAccountModal
            trigger={
              <Button className="h-9 rounded-lg px-3 font-medium">
                {t('Create')}
              </Button>
            }
          />
        </div>
      </div>
      <AccountTable className="min-h-0 flex-1" />
    </div>
  );
};

export default SubAccounts;
