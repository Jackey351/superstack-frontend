import React, { useCallback, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useTranslations } from 'next-intl';
import { useActiveWallet } from '@/context/wallet';

const AccountModeSwitch = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'basic' | 'unified'>(
    'basic',
  );

  const handleSwitchMode = useCallback(() => {
    setSelectedMode(selectedMode === 'basic' ? 'unified' : 'basic');
    setIsOpen(false);
  }, [selectedMode]);

  if (!wallet?.solanaAddress) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="flex cursor-pointer items-center rounded-md bg-white/4">
          <button
            className={cn(
              'h-5 rounded-md px-2.5 py-0 text-sm',
              selectedMode === 'basic'
                ? 'bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/25'
                : 'text-slate-500 hover:text-slate-50',
            )}
          >
            {t('Basic')}
          </button>
          <button
            className={cn(
              'h-5 rounded-md px-2.5 py-0 text-sm',
              selectedMode === 'unified'
                ? 'bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/25'
                : 'text-slate-500 hover:text-slate-50',
            )}
          >
            {t('Unified')}
          </button>
        </div>
      </DialogTrigger>
      <DialogContent
        className={cn(
          'bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 flex max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2',
        )}
      >
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center">
            <span className="mx-auto text-base font-normal">
              {selectedMode === 'unified' ? t('Basic Mode') : t('Unified Mode')}
            </span>
          </DialogTitle>
        </DialogHeader>
        <div className="flex w-full flex-col gap-4 p-4">
          <div className="text-sm text-slate-500">
            {selectedMode === 'unified'
              ? t('basic_mode_description')
              : t.rich('unified_mode_description', {
                  s: (chunks) => <span className="text-blue">{chunks}</span>,
                })}
          </div>
          <div className="text-sm text-slate-500">
            {selectedMode === 'unified'
              ? t('switch_to_basic_mode_description')
              : t('switch_to_unified_mode_description')}
          </div>
          {selectedMode === 'unified' && (
            <div className="text-sm text-red-500">
              {t('unavailable_to_switch_to_basic_mode', {
                amount: 1000,
                tokenName: 'USDC',
              })}
            </div>
          )}
          <Button
            onClick={handleSwitchMode}
            className="h-10! w-full rounded-full"
          >
            {t('Switch')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AccountModeSwitch;
