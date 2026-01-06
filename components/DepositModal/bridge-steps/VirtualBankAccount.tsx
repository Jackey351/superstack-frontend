'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn, formatUnderlinedString } from '@/lib/utils';
import { TransferDetail } from '@/types/bridge.xyz';
import CopyIcon from '@/components/CopyIcon';
import ArrowIcon from '@/public/wallet/arrow2.svg';
import { toast } from 'sonner';
import SelectField from '@/components/SelectField';
import ErrorIcon from '@/public/error.svg';
import Link from 'next/link';

const paymentRailOptions = [
  { label: '🇺🇸 USD (ACH)', value: 'USD (ACH)', triggerLabel: 'USD (ACH)' },
  { label: '🇺🇸 USD (Wire)', value: 'USD (Wire)', triggerLabel: 'USD (Wire)' },
  { label: '🇪🇺 EUR (SEPA)', value: 'EUR (SEPA)', triggerLabel: 'EUR (SEPA)' },
  { label: '🇲🇽 MXN (SPEI)', value: 'MXN (SPEI)', triggerLabel: 'MXN (SPEI)' },
];

interface BankAccountInfo {
  bank_account_number: string;
  bank_routing_number: string;
  bank_beneficiary_name: string;
  bank_beneficiary_address: string;
  bank_name: string;
  bank_address: string;
}

export default function VirtualBankAccount({
  bankAccountInfo,
  transferDetail,
  selectedPaymentRail,
  setSelectedPaymentRail,
  expanded,
  setExpanded,
  activeTab,
  // setActiveTab,
}: {
  bankAccountInfo?: BankAccountInfo;
  transferDetail?: TransferDetail;
  selectedPaymentRail: string;
  setSelectedPaymentRail: React.Dispatch<React.SetStateAction<string>>;
  expanded: boolean;
  setExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  activeTab: 'details' | 'fees';
  // setActiveTab: React.Dispatch<React.SetStateAction<'details' | 'fees'>>;
}) {
  const t = useTranslations();
  const entries = useMemo(
    () =>
      bankAccountInfo
        ? Object.entries(bankAccountInfo)
            .filter(([key]) => key !== 'amount')
            .sort(([aKey], [bKey]) =>
              aKey === 'deposit_message'
                ? -1
                : bKey === 'deposit_message'
                  ? 1
                  : 0,
            )
        : [],
    [bankAccountInfo],
  );

  const extraRef = useRef<HTMLDivElement | null>(null);
  // const [extraHeight, setExtraHeight] = useState(0);

  // useEffect(() => {
  //   if (extraRef.current) {
  //     setExtraHeight(extraRef.current.scrollHeight);
  //   }
  // }, [entries, expanded]);

  useEffect(() => {
    if (transferDetail?.state === 'payment_processed') {
      toast.success('Payment Processed');
    }
  }, [transferDetail?.state]);

  // if (transferDetail?.state && transferDetail.state !== 'awaiting_funds') {
  //   return (
  //     <div
  //       className={`flex max-h-[88vh] flex-col items-center justify-center gap-2 ${!expanded ? 'h-[457.43px]' : 'h-[712.39px]'}`}
  //     >
  //       <div>
  //         {transferDetail.state === 'payment_processed' ? (
  //           <SuccessIcon className="size-[90px]" />
  //         ) : transferDetail.state === 'canceled' ||
  //           transferDetail.state === 'undeliverable' ||
  //           transferDetail.state === 'returned' ||
  //           transferDetail.state === 'refunded' ? (
  //           <ErrorIcon className="size-[90px]" />
  //         ) : (
  //           <LoadingIcon className="size-[90px] animate-spin" />
  //         )}
  //       </div>
  //       <div className={`text-xl`}>
  //         {t(formatUnderlinedString(transferDetail.state) ?? '')}
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="max-h-[88vh] px-4 pt-3 pb-0 text-sm">
      <div className="space-y-4">
        <SelectField
          useLabelAsUniqueKey
          value={selectedPaymentRail}
          onChange={(value: string) => {
            setSelectedPaymentRail(value);
          }}
          options={paymentRailOptions}
          selectTriggerClassName="!bg-white/8 !h-9"
          triggerText={
            paymentRailOptions.find(
              (item) => item.value === selectedPaymentRail,
            )?.label ?? 'USD (ACH)'
          }
        />
        {/* Tabs */}
        <div className="relative">
          <div className="mb-2 flex items-center gap-1.5 px-[2px] text-xs text-slate-500">
            <ErrorIcon className="size-3" />
            <div>
              {t('Processing time:')}{' '}
              {t(
                selectedPaymentRail === 'USD (ACH)'
                  ? 'same day - 1 business day'
                  : selectedPaymentRail === 'USD (Wire)'
                    ? '~1 hour after sending'
                    : selectedPaymentRail === 'EUR (SEPA)'
                      ? '1-2 business days'
                      : '<30 seconds',
              )}{' '}
              <Link
                href={
                  'https://apidocs.bridge.xyz/platform/orchestration/more/cutoffs'
                }
                className="underline"
                target="_blank"
                rel="noreferrer noopener"
              >
                {t('Learn more')}
              </Link>
            </div>
            {/* {[
              {
                key: 'details' as const,
                label: t('Account Details'),
              },
              {
                key: 'fees' as const,
                label: t('Fees and Time'),
              },
            ].map((tab) => (
              <button
                key={tab.key}
                className={cn(
                  'relative flex-1 cursor-pointer py-2 text-sm',
                  tab.key === activeTab
                    ? 'border-b-2 border-b-slate-50 text-slate-50'
                    : 'border-b-[0.5px] border-white/10 text-slate-400',
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))} */}
          </div>
          {/* <div className="h-px w-full bg-white/10" /> */}
        </div>

        {activeTab === 'fees' && (
          <div className="space-y-4">
            {(() => {
              const processingTimeMap: Record<string, string> = {
                'USD (ACH)': `1-2 ${t('business days')}`,
                'USD (Wire)': `~1 ${t('hour')}`,
                'EUR (SEPA)': `1-2 ${t('business days')}`,
                'MXN (SPEI)': `<30 ${t('seconds')}`,
              };
              const processingTime = processingTimeMap[selectedPaymentRail];

              const sections = [
                {
                  title: t('Fees'),
                  lines: [
                    `${t('Processing fee')}: 0.04%`,
                    t('Bank fees may also apply'),
                  ],
                },
                {
                  title: t('Processing time'),
                  lines: [processingTime],
                },
              ];

              return sections.map((section) => (
                <div
                  key={section.title as string}
                  className="rounded-xl border border-white/5 p-4"
                >
                  <div className="mb-2 text-sm text-slate-500">
                    {section.title}
                  </div>
                  <div className="space-y-2">
                    {section.lines.map((line) => (
                      <div
                        key={line as string}
                        className="text-sm text-slate-50"
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ));
            })()}
          </div>
        )}

        {/* Region Selection */}
        {/* <div className="flex gap-[5px]">
          {regions.map((region) => (
            <button
              key={region.value}
              onClick={() => {
                const value = region.value as 'EUR' | 'USA';
                setSelectedRegion(value);
              }}
              className={`flex-1 cursor-pointer rounded-lg px-4 py-3 transition-colors ${
                selectedRegion === region.value
                  ? 'border border-white/3 bg-white/10 text-slate-50'
                  : 'border border-transparent text-slate-500'
              }`}
            >
              {region.label}
            </button>
          ))}
        </div> */}

        {/* Bank Details */}
        {activeTab === 'details' && (
          <div className="space-y-4 rounded-xl">
            {entries.length > 0 && (
              <div
                ref={extraRef}
                style={{
                  maxHeight: expanded
                    ? `${(453.05 / window.innerHeight) * 100}vh`
                    : '290px',
                  overflow: expanded ? 'auto' : 'hidden',
                  transition: 'max-height 300ms ease',
                }}
                className="space-y-3"
              >
                {entries.map(([key, value]) => {
                  const displayText =
                    key === 'BankAddress'
                      ? `${value.Street}, ${value.City}, ${value.State} ${value.PostCode}, ${value.Country}`
                      : key === 'payment_rail' || key === 'currency'
                        ? String(value).toUpperCase()
                        : String(value);
                  return (
                    <div
                      key={key}
                      className={cn(
                        'rounded-xl border border-white/5 px-4 py-3',
                        key === 'deposit_message' && 'border-[#FFC43C80]',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <label className="mb-[6px] text-slate-500">
                            {t(formatUnderlinedString(key) ?? '')}
                          </label>
                          <p className="pt-1.5 break-all text-slate-50">
                            {displayText}
                          </p>
                        </div>
                        {key !== 'payment_rail' && key !== 'currency' && (
                          <CopyIcon
                            value={displayText}
                            iconClassName="text-brand-primary"
                            className="flex size-9 items-center justify-center rounded-full bg-[#0092FF26]"
                          />
                        )}
                      </div>
                      {key === 'deposit_message' && (
                        <div className="flex gap-1.5 pt-2.5 text-xs text-[#FFC43C]">
                          <ErrorIcon className="mt-[1px] size-3" />{' '}
                          {t(
                            'Include this memo in your transfer to ensure funds are routed correctly',
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {entries.length > 0 && (
              <button
                className="flex cursor-pointer items-center gap-1 pb-4 text-sm text-slate-400"
                onClick={() => {
                  if (expanded && extraRef.current) {
                    extraRef.current.scrollTop = 0;
                  }
                  setExpanded((v) => !v);
                }}
              >
                {expanded ? t('Less') : t('More')}
                <ArrowIcon className={expanded ? 'rotate-180' : undefined} />
              </button>
            )}
          </div>
        )}

        {/* Contact Support Button */}
        {/* <div className="pb-4">
          <Button className="h-10 w-full rounded-lg text-slate-50">
            {t('Contact Support')}
          </Button>
        </div> */}
      </div>
    </div>
  );
}
