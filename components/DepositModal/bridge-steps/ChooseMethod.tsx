'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { BridgeStep, useBridgeStep } from '../store';
import { useCWI } from '@/hooks/use-cwi';

const paymentRailOptions = [
  {
    flag: '🇺🇸',
    paymentRail: 'USD (ACH)',
    processingTime: 'Same day - 1 business day processing',
  },
  {
    flag: '🇺🇸',
    paymentRail: 'USD (Wire)',
    processingTime: '~1 hour processing',
  },
  {
    flag: '🇪🇺',
    paymentRail: 'EUR (SEPA)',
    processingTime: '1 - 2 business days processing',
  },
  {
    flag: '🇲🇽',
    paymentRail: 'MXN (SPEI)',
    processingTime: '<30 seconds processing',
  },
];

export default function ChooseMethod({
  setSelectedPaymentRail,
}: {
  setSelectedPaymentRail: React.Dispatch<React.SetStateAction<string>>;
}) {
  const t = useTranslations();
  const [, setBridgeStep] = useBridgeStep();
  const { customerId } = useCWI();
  console.log({ customerId });
  return (
    <div className="max-h-[88vh] space-y-3 px-4 py-3">
      {paymentRailOptions.map((item) => (
        <div
          key={item.paymentRail}
          className="group relative flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/5 bg-white/5 p-3 hover:bg-white/8"
          onClick={() => {
            setSelectedPaymentRail(item.paymentRail);
            if (!customerId) {
              setBridgeStep(BridgeStep.START);
            } else {
              setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
            }
          }}
        >
          <div className="flex size-7 items-center justify-center rounded-full bg-white/8 pt-1">
            {item.flag}
          </div>
          <div className="space-y-0.5">
            <div className="text-sm text-white">{item.paymentRail}</div>
            <div className="text-xs text-slate-500">
              {t(item.processingTime)}
            </div>
          </div>
          <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
        </div>
      ))}
    </div>
  );
}
