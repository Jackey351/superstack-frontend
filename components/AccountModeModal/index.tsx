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
  const lastTypeRef = useRef(type);
  if (type !== null) {
    lastTypeRef.current = type;
  }

  const displayType = lastTypeRef.current;

  return (
    <Dialog open={type !== null} onOpenChange={onClose}>
      <DialogContent className="bg-white-100-gradient border-white-200 w-[400px] border backdrop-blur-[50px]">
        {displayType === 'unified' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Unified Mode</DialogTitle>
            </DialogHeader>
            <DialogDescription className="text-sm leading-relaxed text-slate-300">
              In Unified Mode, your{' '}
              <a href="#" className="text-[#0092ff] underline">
                margin-eligible assets
              </a>{' '}
              automatically count as collateral for trading—giving you higher
              buying power and a unified margin health.
            </DialogDescription>
            <p className="text-sm leading-relaxed text-slate-400">
              You can switch back to Basic Mode anytime once liabilities are
              zero.
            </p>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Basic Mode</DialogTitle>
            </DialogHeader>
            <DialogDescription className="text-sm leading-relaxed text-slate-300">
              Basic Mode does not support cross-margin yet, we&apos;re working
              on it. To switch to Basic Mode, you must first clear all
              liabilities.
            </DialogDescription>
            <p className="text-sm leading-relaxed text-slate-400">
              You can switch back to Unified Mode anytime.
            </p>
          </>
        )}
        <Button
          className="mt-2 w-full bg-[#0092ff] text-white hover:bg-[#0092ff]/90"
          onClick={onConfirm}
        >
          Switch
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default AccountModeModal;
