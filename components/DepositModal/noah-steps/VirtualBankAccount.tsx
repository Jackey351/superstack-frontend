'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const regions = [
  { value: 'EUR', label: 'EUR (SEPA)' },
  { value: 'USA', label: 'USA (WWW)' },
];

// const bankDetailsMap = {
//   EUR: [
//     { label: 'Bank Name', value: 'BANKING CIRCLE S.A.' },
//     {
//       label: 'IBAN',
//       value: 'DE91093000000000004819',
//       className: 'tracking-wider',
//     },
//     {
//       label: 'SWIFT (BIC)',
//       value: 'JIFEOMIEWOI',
//       className: 'tracking-wider',
//     },
//     { label: 'Beneficiary Name', value: 'Superstack' },
//     { label: 'Bank Address', value: 'Maxy 49, Munich, 80538' },
//   ],
//   USA: [
//     { label: 'Bank Name', value: 'BANKING CIRCLE USA' },
//     {
//       label: 'Account Number',
//       value: '1234567890',
//       className: 'tracking-wider',
//     },
//     {
//       label: 'Routing Number',
//       value: '123456789',
//       className: 'tracking-wider',
//     },
//     { label: 'SWIFT (BIC)', value: 'BCIRUSNY', className: 'tracking-wider' },
//     { label: 'Beneficiary Name', value: 'Superstack' },
//     { label: 'Bank Address', value: '123 Main St, New York, NY 10001' },
//   ],
// };

interface BankAccountInfo {
  AccountHolderName: string;
  AccountNumber: string;
  BankAddress: {
    City: string;
    Country: string;
    PostCode: string;
    State: string;
    Street: string;
  };
  BankCode: string;
  BankName: string;
  PaymentMethodID: string;
  PaymentMethodType: string;
}

export default function VirtualBankAccount({
  bankAccountInfo,
}: {
  bankAccountInfo: BankAccountInfo;
}) {
  // const { wallet } = useActiveWallet();
  // const forwardSolanaAddress = wallet?.forwardSolanaAddress;
  // const { bridgeSol } = useBridgeSol();
  const [selectedRegion, setSelectedRegion] = useState<'EUR' | 'USA'>('EUR');
  const t = useTranslations();
  // const bankDetails = bankDetailsMap[selectedRegion];

  // const intervalRef = useRef<NodeJS.Timeout>(null);
  // useEffect(() => {
  //   if (forwardSolanaAddress) {
  //     // Clear any existing interval
  //     if (intervalRef.current) {
  //       clearInterval(intervalRef.current);
  //     }
  //     // Start polling
  //     intervalRef.current = setInterval(() => {
  //       bridgeSol();
  //     }, 5000);
  //   }

  //   // Cleanup on unmount
  //   return () => {
  //     if (intervalRef.current) {
  //       clearInterval(intervalRef.current);
  //     }
  //   };
  // }, [forwardSolanaAddress]);

  return (
    <div className="h-[calc(100vh-96px)] px-5 pb-[15px] text-sm">
      <div className="space-y-4">
        {/* Description */}
        <p className="leading-relaxed text-slate-50">
          Payments received through this virtual bank account will be
          automatically converted to USDC and deposited into your Superstack
          wallet
        </p>

        {/* Region Selection */}
        <div className="flex gap-[5px]">
          {regions.map((region) => (
            <button
              key={region.value}
              onClick={() => setSelectedRegion(region.value as 'EUR' | 'USA')}
              className={`flex-1 cursor-pointer rounded-lg px-4 py-3 transition-colors ${
                selectedRegion === region.value
                  ? 'border border-white/3 bg-white/10 text-slate-50'
                  : 'border border-transparent text-slate-500'
              }`}
            >
              {region.label}
            </button>
          ))}
        </div>

        {/* Bank Details */}
        <div className="space-y-4 rounded-xl border border-white/5 px-[18px] py-4">
          {Object.entries(bankAccountInfo).map(([key, value]) => (
            <div key={key}>
              <label className="mb-[6px] text-slate-500">
                {t(key.replace(/([a-z])([A-Z])/g, '$1 $2'))}
              </label>
              <p className={cn('text-slate-50')}>
                {key === 'BankAddress'
                  ? `${value.Street}, ${value.City}, ${value.State} ${value.PostCode}, ${value.Country}`
                  : value}
              </p>
            </div>
          ))}
        </div>

        {/* Contact Support Button */}
        <div className="pb-4">
          <Button className="h-10 w-full rounded-lg text-slate-50">
            {t('Contact Support')}
          </Button>
        </div>
      </div>
    </div>
  );
}
