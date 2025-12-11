import CopyIcon from '@/components/CopyIcon';
import {
  createRowConfig,
  Row,
} from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useIsMobile } from '@/hooks/use-mobile';
import { AccountInfo } from '@/services/lighter/types';
import { useTranslations } from 'next-intl';

interface AboutContentProps {
  data?: AccountInfo;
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
                {data?.l1_address
                  ? `${data.l1_address.slice(0, 4)}...${data.l1_address.slice(-4)}`
                  : '-'}
                <CopyIcon
                  value={data?.l1_address ?? ''}
                  className="text-slate-400"
                />
              </div>
            ),
          },
          isLoading,
        )}
      />
      {/* <Row
        className="items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Leader'),
            labelClassName: 'flex-1',
            value: (
              <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
                {data.l1_address
                  ? `${data.l1_address.slice(0, 4)}...${data.l1_address.slice(-4)}`
                  : '-'}
                <CopyIcon
                  value={data.l1_address ?? ''}
                  className="text-slate-400"
                />
              </div>
            ),
          },
          isLoading,
        )}
      /> */}
      <Row
        className="h-auto items-start"
        labelWidth={isMobile ? 'auto' : undefined}
        {...createRowConfig(
          {
            label: t('Description'),
            labelClassName: 'flex-1',
            value: (
              <div className="ml-10 font-sans text-sm break-words">
                {data?.description}
              </div>
            ),
          },
          isLoading,
        )}
      />
    </>
  );
};
