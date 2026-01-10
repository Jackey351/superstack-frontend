'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FC, useRef } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { AccountMode } from 'superstack-wallet-sdk';
import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';
import { useActiveWallet } from '@/context/wallet';
import numbro from 'numbro';

interface AccountModeModalProps {
  type: AccountMode | null;
  onConfirm: () => void;
  onClose: () => void;
}

const AccountModeModal: FC<AccountModeModalProps> = ({
  type,
  onConfirm,
  onClose,
}) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { data: accountData, isLoading: isLoadingAccount } =
    useQueryAccountByIds({
      accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
      enabled: !!wallet?.ethereumAddress && type !== null,
    });
  const lastTypeRef = useRef(type);
  if (type !== null) {
    lastTypeRef.current = type;
  }

  const displayType = lastTypeRef.current;

  const outstandingBorrow = accountData?.accounts?.[0]?.outstanding_borrow ?? 0;

  return (
    <Dialog open={type !== null} onOpenChange={onClose}>
      <DialogContent className="bg-white-100-gradient border-white-200 w-[400px] border p-5 backdrop-blur-[50px]">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {displayType === AccountMode.Unified
              ? t('Unified Mode')
              : t('Basic Mode')}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-sm leading-relaxed text-slate-300">
          {displayType === AccountMode.Unified
            ? t.rich('unified_mode_description', {
                s: (chunks) => (
                  <Link href="#" className="text-brand-primary underline">
                    {chunks}
                  </Link>
                ),
              })
            : t('basic_mode_description')}
        </DialogDescription>
        <p className="text-sm leading-relaxed text-slate-400">
          {displayType === AccountMode.Unified
            ? t('switch_to_unified_mode_description')
            : t('switch_to_basic_mode_description')}
        </p>
        {displayType !== AccountMode.Unified && outstandingBorrow > 0 && (
          <div className="text-sm text-red-500">
            {t('unavailable_to_switch_to_basic_mode', {
              amount: numbro(outstandingBorrow).format({
                average: true,
                mantissa: 2,
              }),
              tokenName: 'USDC',
            })}
          </div>
        )}
        <Button
          className="mt-2 h-10 w-full rounded-full"
          onClick={onConfirm}
          disabled={isLoadingAccount || outstandingBorrow > 0}
        >
          {t('Switch')}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AccountModeModal;
