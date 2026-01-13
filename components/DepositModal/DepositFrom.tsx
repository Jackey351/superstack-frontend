import { Button } from '@/components/ui/button';
import IconCrypto from '@/public/icon-deposit-crypto.svg';
import IconBank from '@/public/icon-bank-transfer.svg';
import IconCardTransfer from '@/public/icon-card-transfer.svg';
import {
  BridgeStep,
  DepositStep,
  depositStepAtom,
  useBridgeStep,
} from './store';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { getBridgeKYCLinks } from '@/api/bridge.xyz';
import { useQuery } from '@tanstack/react-query';
import { useCWI } from '@/hooks/use-cwi';
import { IS_PROD_ENV } from '@/constants';

export const DepositFrom = () => {
  const t = useTranslations();
  const setDepositStep = useSetAtom(depositStepAtom);
  const [, setBridgeStep] = useBridgeStep();
  const { customerId } = useCWI();

  const handleBankTransfer = () => {
    // if (IS_PROD_ENV) {
    //   toast.warning(t('Coming soon'));
    // } else {
    setBridgeStep(BridgeStep.CHOOSE_METHOD);
    setDepositStep(DepositStep.BRIDGE);
    // }
  };

  const { data: KYCLinks } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled: !!customerId,
    staleTime: 0,
    gcTime: 0,
    // select(data) {
    //   return {
    //     ...data,
    //     kyc_status: 'awaiting_ubo',
    //     tos_status: 'approved',
    //   };
    // },
    refetchInterval: (latestData) =>
      latestData.state.data?.kyc_status === 'awaiting_ubo' ||
      latestData.state.data?.kyc_status === 'under_review' ||
      latestData.state.data?.tos_status !== 'approved'
        ? 1000
        : false,
  });

  const isKYCPending =
    KYCLinks?.kyc_status === 'awaiting_ubo' ||
    KYCLinks?.kyc_status === 'under_review';

  const Options = [
    {
      id: DepositStep.WALLET_SELECTION,
      name: t('Crypto'),
      icon: <IconCrypto className="size-7" />,
      description: t('Transfer_From_Wallet'),
      onClick: () =>
        setDepositStep(
          IS_PROD_ENV
            ? DepositStep.WALLET_SELECTION
            : DepositStep.SELECT_NETWORK_V2,
        ),
      disabled: false,
    },
    {
      id: DepositStep.BRIDGE,
      name: t('Bank'),
      icon: <IconBank className="size-7" />,
      description: t('Transfer_From_Bank'),
      onClick: handleBankTransfer,
      disabled: isKYCPending,
    },
    {
      id: DepositStep.CARD_DEPOSIT,
      name: t('Card'),
      icon: <IconCardTransfer className="size-7" />,
      description: t('Transfer_From_Card'),
      onClick: () => setDepositStep(DepositStep.CARD_DEPOSIT),
      disabled: false,
    },
  ];

  return (
    <div className="flex flex-col gap-3 p-4">
      {Options.sort((a, b) => Number(a.disabled) - Number(b.disabled)).map(
        (option) => (
          <Button
            key={option.id}
            variant="ghost"
            className={cn(
              'group bg-white-300 border-white-100 relative flex h-15 w-full items-center justify-start gap-2.5 rounded-xl border px-3 hover:bg-white/8',
            )}
            onClick={option.onClick}
            disabled={option.disabled}
          >
            {option.icon}
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-[15px] text-slate-50">{option.name}</span>
              <span className="text-[13px] text-slate-500">
                {option.description}
              </span>
            </div>
            {option.disabled ? (
              <span className="absolute top-1/2 right-4 -translate-y-1/2 transform text-sm text-slate-400">
                {t(
                  option.id === DepositStep.BRIDGE && isKYCPending
                    ? 'Under Review'
                    : 'Coming soon',
                )}
              </span>
            ) : (
              <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
            )}
          </Button>
        ),
      )}
    </div>
  );
};
