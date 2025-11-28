import CopyIcon from '@/components/CopyIcon';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useQueryHyperbeatVault } from '@/context/vault/hyperbeat/hooks/useQueryHyperbeatVault';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from 'next-intl';
import ExternalLinkIcon from '@/public/external_link.svg';
import Link from 'next/link';
interface AboutContentProps {
  data?: ReturnType<typeof useQueryHyperbeatVault>['data'];
  isLoading: boolean;
}

export const AboutContent = ({ data, isLoading }: AboutContentProps) => {
  const isMobile = useIsMobile();
  const t = useTranslations();
  console.log(data);
  return (
    <>
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Provider'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                Hyperbeat
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Strategist'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data?.vaultConfig?.strategyProvider?.name ?? '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Infrastructure'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data?.vaultConfig?.infrastructureProvider?.name ?? '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Performance Fee'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data?.vaultConfig?.performanceFee ?? '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Withdrawal Period'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data?.vaultConfig?.withdrawalLockPeriod ?? '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Deposit Lock Period'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data?.vaultConfig
                  ? (data?.vaultConfig as { depositLockPeriod: string })
                      ?.depositLockPeriod || '0'
                  : '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Contract'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                <Link
                  target="_blank"
                  className="flex items-center gap-1"
                  href={`https://etherscan.io/address/${data?.vaultInfo?.address}`}
                >
                  {data?.vaultInfo?.address
                    ? `${data?.vaultInfo?.address.slice(0, 4)}...${data?.vaultInfo?.address.slice(-4)}`
                    : '-'}
                  <ExternalLinkIcon className="cursor-pointer text-slate-400" />
                  <CopyIcon
                    value={data?.vaultInfo?.address ?? ''}
                    className="text-slate-400"
                  />
                </Link>
              </div>
            ),
          },
          isLoading,
        )}
      />
      <Row
        className="h-auto items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Description'),
            labelClassName: 'flex-1',
            value: (
              <div className="ml-10 font-sans text-sm break-words">
                {data?.vaultInfo?.description ||
                  data?.vaultConfig?.description ||
                  '-'}
              </div>
            ),
          },
          isLoading,
        )}
      />
    </>
  );
};
