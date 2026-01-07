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

interface AccountModeModalProps {
  type: 'unified' | 'basic' | null;
  onConfirm: () => void;
  onClose: () => void;
}

const AccountModeModal: FC<AccountModeModalProps> = ({
  type,
  onConfirm,
  onClose,
}) => {
  const t = useTranslations();
  const lastTypeRef = useRef(type);
  if (type !== null) {
    lastTypeRef.current = type;
  }

  const displayType = lastTypeRef.current;

  return (
    <Dialog open={type !== null} onOpenChange={onClose}>
      <DialogContent className="bg-white-100-gradient border-white-200 w-[400px] border p-5 backdrop-blur-[50px]">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {displayType === 'unified' ? t('Unified Mode') : t('Basic Mode')}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription className="text-sm leading-relaxed text-slate-300">
          {displayType === 'basic'
            ? t('basic_mode_description')
            : t.rich('unified_mode_description', {
                s: (chunks) => (
                  <Link href="#" className="text-brand-primary underline">
                    {chunks}
                  </Link>
                ),
              })}
        </DialogDescription>
        <p className="text-sm leading-relaxed text-slate-400">
          {displayType === 'basic'
            ? t('switch_to_basic_mode_description')
            : t('switch_to_unified_mode_description')}
        </p>
        {displayType === 'basic' && (
          <div className="text-sm text-red-500">
            {t('unavailable_to_switch_to_basic_mode', {
              amount: 1000,
              tokenName: 'USDC',
            })}
          </div>
        )}
        <Button className="mt-2 h-10 w-full rounded-full" onClick={onConfirm}>
          {t('Switch')}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AccountModeModal;
