'use client';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTranslations } from 'next-intl';

export default function ClaimSuccessDialog({
  open,
  onOpenChange,
  claimedAmount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  claimedAmount: number;
}) {
  const t = useTranslations();

  const pointsDisplay = `${(claimedAmount * 10).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

  const amountDisplay = `${claimedAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="border-white-100 bg-white-100-gradient h-auto w-full rounded-xl border px-5 pt-7 pb-5 backdrop-blur-[500px] md:w-100"
        overlayclassname="bg-black/25 backdrop-blur-[2px]"
        hideCloseButton
      >
        {/* <DialogHeader>
          <DialogTitle className="text-center text-base font-normal text-slate-50">
            {t('Thank you!')}
          </DialogTitle>
        </DialogHeader> */}
        <div className="text-center text-base font-normal text-slate-50">
          <div>{t('Thank you!')}</div>
          <div className="py-8 text-5xl font-medium">{`$${amountDisplay}`}</div>
          <div className="px-2 text-sm text-slate-50">
            {t.rich('claim_success_dialog_tip', {
              points: `${pointsDisplay} points`,
              amount: `${amountDisplay} USDC`,
              s1: (chunks) => <span className="text-blue">{chunks}</span>,
              s2: (chunks) => <span className="text-blue">{chunks}</span>,
            })}
          </div>
          <div className="flex items-center justify-center gap-3 pt-5">
            <button
              className="flex-1 cursor-pointer rounded-full bg-white/5 py-3 text-sm"
              onClick={() => onOpenChange(false)}
            >
              {t('Share Referral Link')}
            </button>
            <button
              className="bg-brand-primary flex-1 cursor-pointer rounded-full py-3 text-sm text-slate-50"
              onClick={() => onOpenChange(false)}
            >
              {t('Done')}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
