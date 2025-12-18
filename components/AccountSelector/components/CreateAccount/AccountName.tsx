import React, { useCallback } from 'react';
import { useAccountSelector } from '../../context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

const AccountName = () => {
  const { accountName, setAccountName, isLoading, onSubmit } =
    useAccountSelector();
  const t = useTranslations();

  const handleSetAccountName = useCallback(
    (accountName: string) => {
      setAccountName(accountName);
    },
    [setAccountName],
  );

  return (
    <div className="flex flex-col gap-4">
      <Input
        value={accountName}
        onChange={(e) => handleSetAccountName(e.target.value)}
        placeholder={t('Name')}
        className="h-[48px] text-sm"
        maxLength={20}
      />
      <Button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSubmit();
        }}
        className="h-10 w-full rounded-full"
        disabled={!accountName.trim() || isLoading}
      >
        {t('Create')}
      </Button>
    </div>
  );
};

export default AccountName;
