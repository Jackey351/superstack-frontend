import { FC, useEffect, useMemo, useState } from 'react';
// import HyperliquidIcon from '@/components/HyperliquidIcon';
import { cn } from '@/lib/utils';
import copy from 'copy-to-clipboard';
import { Check, ExternalLinkIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { hyperunitGenerateAddress } from '@/api/hyperunit';
import {
  DepositStep,
  hyperunitAddressAtom,
  selectedChainDetailAtom,
  selectedTokenInfoAtom,
  useDepositStep,
} from '@/components/DepositModal/store';
import CopyIcon from '@/public/content_copy.svg';
import IconQrcode from '@/public/qr_code.svg';
import { useQuery } from '@tanstack/react-query';
import { useAtom, useAtomValue } from 'jotai';
import { useActiveWallet } from '@/context/wallet';
import Link from 'next/link';
import { useHyperunitEstimateFees } from '@/components/DepositModal/select-chain/useHyperunitEstimateFees';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';

const HyperunitAddress: FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const [copied, setCopied] = useState<boolean>(false);
  const [, setDepositStep] = useDepositStep();
  const {
    data: estimateFees,
    useFallback,
    isLoading: isLoadingEstimateFees,
  } = useHyperunitEstimateFees();

  const handleCopyAddress = async (address: string) => {
    copy(address);
    toast.success(t('Copied_to_clipboard'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQrcode = async () => {
    setDepositStep(DepositStep.QRCODE);
  };

  const selectedToken = useAtomValue(selectedTokenInfoAtom);
  const selectedChainDetail = useAtomValue(selectedChainDetailAtom);
  const [, setHyperunitAddress] = useAtom(hyperunitAddressAtom);
  const hyperunitToken =
    selectedToken?.type === 'hyperunit' ? selectedToken : undefined;

  const [estimatedMinutes, estimatedFee] = useMemo(() => {
    if (
      !estimateFees ||
      hyperunitToken?.depositEtaKey === undefined ||
      hyperunitToken?.depositFeeKey === undefined
    )
      return [undefined, undefined];

    return [
      Number(
        estimateFees?.[hyperunitToken.depositEtaKey] as number | undefined,
      ),
      Number(
        estimateFees?.[hyperunitToken.depositFeeKey] as number | undefined,
      ).toFixed(2),
    ];
  }, [estimateFees, hyperunitToken]);

  const { data: hyperunitAddress, isLoading: isLoadingHyperunitAddress } =
    useQuery({
      /* eslint-disable @tanstack/query/exhaustive-deps */
      queryKey: [
        'hyperunit-generate-address',
        {
          srcChain: selectedChainDetail?.id.toLowerCase() ?? '',
          dstChain: 'hyperliquid',
          asset: hyperunitToken?.assetAddr ?? '',
          dstAddr: wallet?.ethereumAddress ?? '',
        },
      ],
      enabled:
        !!hyperunitToken &&
        !!wallet?.ethereumAddress &&
        !!selectedChainDetail?.id &&
        !isLoadingEstimateFees,
      queryFn: ({ queryKey: [, params] }) =>
        hyperunitGenerateAddress(params, {
          useFallback,
        }),
      select: (data) => data.address,
    });

  const AddressToCopy = useMemo(() => {
    return {
      name: selectedChainDetail?.name,
      address: hyperunitAddress,
      icon: selectedChainDetail?.icon,
    };
  }, [hyperunitAddress, selectedChainDetail?.name, selectedChainDetail?.icon]);

  useEffect(() => {
    if (hyperunitAddress) {
      setHyperunitAddress(hyperunitAddress);
    }
  }, [hyperunitAddress, setHyperunitAddress]);

  return (
    <div className={cn('flex w-full flex-col gap-2 pb-20', className)}>
      <div className="text-sm text-slate-400">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm text-slate-50">
            Deposit with Unit
            <Link
              href="https://app.hyperunit.xyz/"
              target="_blank"
              className="text-brand-primary"
              rel="noopener noreferrer"
            >
              <ExternalLinkIcon className="size-3.5" />
            </Link>
          </div>
          {isLoadingEstimateFees ? (
            <>
              <DefaultSkeleton innerClassName="w-full" />
              <DefaultSkeleton innerClassName="w-[50%]" />
              <DefaultSkeleton innerClassName="w-full" className="mt-4" />
              <DefaultSkeleton innerClassName="w-full" />
              <DefaultSkeleton innerClassName="w-[50%]" />
            </>
          ) : (
            hyperunitToken &&
            selectedChainDetail && (
              <>
                <div className="text-xs text-slate-400">
                  Funds should arrive after ~
                  {`${isLoadingEstimateFees ? '-' : (estimatedMinutes ?? '-')} minutes`}
                  . This service is provided by Unit Protocol, an independent
                  third-party. Unit Protocol charges an estimated fee of ~
                  {`$${isLoadingEstimateFees ? '-' : (estimatedFee ?? '-')}`}.
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  There is a minimum deposit of{' '}
                  {`${hyperunitToken.minDeposit} ${hyperunitToken.symbol}`}. The
                  address below can only receive {hyperunitToken.symbol} on the{' '}
                  {selectedChainDetail.name} network. Any other asset (e.g.,
                  USDC, USDT) sent from {selectedChainDetail.name} will be lost.
                  Deposits below{' '}
                  {`${hyperunitToken.minDeposit} ${hyperunitToken.symbol}`} will
                  result in a loss of funds.
                </div>
              </>
            )
          )}
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-2 pt-2 text-sm">
        <div className="flex items-center gap-2">
          {AddressToCopy?.icon}
          <span className="text-[15px] font-normal">{AddressToCopy?.name}</span>
        </div>
        {isLoadingHyperunitAddress || !AddressToCopy?.address ? (
          <DefaultSkeleton innerClassName="w-[110px]" />
        ) : (
          <div className="ml-auto flex items-center gap-2 text-[15px] text-slate-400">
            <div className="group flex items-center gap-2">
              <span
                className="cursor-pointer text-slate-500 transition-colors group-hover:text-slate-50"
                onClick={() => handleCopyAddress(AddressToCopy?.address || '')}
              >
                {AddressToCopy?.address?.slice(0, 4)}...
                {AddressToCopy?.address?.slice(-4)}
              </span>
              {copied ? (
                <Check className="size-4 group-hover:text-slate-50" />
              ) : (
                <div
                  onClick={() =>
                    handleCopyAddress(AddressToCopy?.address || '')
                  }
                >
                  <CopyIcon
                    value={AddressToCopy?.address ?? ''}
                    className="size-4 cursor-pointer text-slate-500 transition-colors group-hover:text-slate-50"
                  />
                </div>
              )}
            </div>

            <IconQrcode
              className="size-4 cursor-pointer text-slate-500 transition-colors hover:text-slate-50"
              onClick={handleQrcode}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HyperunitAddress;
