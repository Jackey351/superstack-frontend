import CopyIcon from '@/components/CopyIcon';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from 'next-intl';
import { VaultAboutData } from './useVaultOverviewData';

interface AboutContentProps {
  data: VaultAboutData;
  isLoading: boolean;
}

export const AboutContent = ({ data, isLoading }: AboutContentProps) => {
  const isMobile = useIsMobile();
  const t = useTranslations();

  return (
    <>
      <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Vault'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data.vaultAddress
                  ? `${data.vaultAddress.slice(0, 4)}...${data.vaultAddress.slice(-4)}`
                  : '-'}
                <CopyIcon
                  value={data.vaultAddress ?? ''}
                  className="text-slate-400"
                />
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
            label: t('Leader'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data.leader
                  ? `${data.leader.slice(0, 4)}...${data.leader.slice(-4)}`
                  : '-'}
                <CopyIcon
                  value={data.leader ?? ''}
                  className="text-slate-400"
                />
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
                {data.description}
              </div>
            ),
          },
          isLoading,
        )}
      />
    </>
  );
};
