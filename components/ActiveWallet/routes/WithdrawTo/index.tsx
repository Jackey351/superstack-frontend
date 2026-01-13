import { Button } from '@/components/ui/button';
import IconCrypto from '@/public/icon-deposit-crypto.svg';
import IconBank from '@/public/icon-bank-transfer.svg';
import CoinbaseIcon from '@/public/wallet/coinbase.svg';

import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import {
  useWithdrawStep,
  useWithdrawToType,
  WithdrawToType,
} from '@/components/WithdrawToModal/store';
// import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { IS_PROD_ENV } from '@/constants';
import { getBridgeKYCLinks } from '@/api/bridge.xyz';
import { useQuery } from '@tanstack/react-query';
import { useCWI } from '@/hooks/use-cwi';

export const WithdrawTo = () => {
  const t = useTranslations();
  const { forward } = useWithdrawStep();
  const [, setWithdrawToType] = useWithdrawToType();
  const { customerId } = useCWI();

  const { data: KYCLinks } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled: !!customerId && !IS_PROD_ENV,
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
      id: WithdrawToType.CRYPTO,
      name: t('Crypto'),
      icon: <IconCrypto className="size-7" />,
      description: t('Transfer_To_Wallet'),
    },
    {
      id: WithdrawToType.FIAT,
      name: t('Bank'),
      icon: <IconBank className="size-7" />,
      description: t('Transfer_To_Bank'),
      disabled: isKYCPending,
    },
    ...(!IS_PROD_ENV
      ? [
          {
            id: WithdrawToType.COINBASE,
            name: t('Coinbase'),
            icon: <CoinbaseIcon className="size-7" />,
            description: t('Transfer_To_Coinbase'),
            disabled: false,
          },
        ]
      : []),
  ];

  const handleDepositFrom = (id: WithdrawToType) => {
    setWithdrawToType(id as WithdrawToType);
    forward();
  };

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
            onClick={() => handleDepositFrom(option.id)}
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
                  option.id === WithdrawToType.FIAT && isKYCPending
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
