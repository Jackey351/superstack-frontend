import CopyIcon from '@/components/CopyIcon';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import OpenInNewIcon from '@/public/open_in_new.svg';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import numeral from 'numeral';
import { useSpotMetaData } from '../../store/spot';
import { Row } from './components/Row';

dayjs.extend(utc);
dayjs.extend(relativeTime);

const SpotDetails = () => {
  const t = useTranslations();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const isMobile = useIsMobile();
  const tokenExplorerLinkMap: Record<string, string> = {
    solana: `https://solscan.io/account/${spotMetaData?.tokenMint}`,
    hyperevm: `https://www.hyperscan.com/token/${spotMetaData?.tokenMint}`,
    hypercore: '',
  };

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'border-white-200 flex flex-col gap-4 border-t p-3',
          isMobile && 'bg-card-gradient mt-2 rounded-lg border',
        )}
      >
        <h4 className="text-sm">{t('Token Details')}</h4>
        <div className="space-y-4">
          <Row
            label={t('Market Cap')}
            loading={!selectedPoolData}
            value={numeral(selectedPoolData?.marketCapUsd)
              .format('0.00a')
              .toUpperCase()}
          />
          <Row
            label={t('FDV')}
            loading={!selectedPoolData}
            value={numeral(selectedPoolData?.fdvUsd)
              .format('0.00a')
              .toUpperCase()}
          />
          <Row
            label={t('Circulating Supply')}
            loading={!spotMetaData}
            value={numeral(spotMetaData?.circulatingSupply)
              .format('0.00a')
              .toUpperCase()}
          />
          <Row
            label={t('Total Supply')}
            loading={!spotMetaData}
            value={numeral(spotMetaData?.totalSupply)
              .format('0.00a')
              .toUpperCase()}
          />
          <Row
            label={t('Address')}
            loading={!spotMetaData}
            value={
              <div className="flex flex-row items-center gap-2">
                <span>
                  {spotMetaData?.tokenMint.slice(0, 4)}...
                  {spotMetaData?.tokenMint.slice(-4)}
                </span>
                <CopyIcon
                  value={spotMetaData?.tokenMint ?? ''}
                  className="text-slate-400"
                  toastMessage={`${spotMetaData?.tokenMint?.slice(0, 6)}...${spotMetaData?.tokenMint?.slice(-4)} copied`}
                />
                {tokenExplorerLinkMap[spotMetaData?.chain ?? ''] && (
                  <Link
                    href={tokenExplorerLinkMap[spotMetaData?.chain ?? '']}
                    target="_blank"
                  >
                    <OpenInNewIcon className="size-4.5 text-slate-400 transition-colors duration-200 hover:text-slate-50" />
                  </Link>
                )}
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default SpotDetails;
