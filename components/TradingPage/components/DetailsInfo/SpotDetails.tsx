import dayjs from 'dayjs';
import React from 'react';
import relativeTime from 'dayjs/plugin/relativeTime';
import CopyIcon from '@/components/CopyIcon';
import OpenInNewIcon from '@/public/open_in_new.svg';
import Link from 'next/link';
import numeral from 'numeral';
import { useSpotMetaData, useSelectedPool } from '../../store/spot';
import { Row } from './components/Row';
import DexIcon from '@/components/DexIcon';
import { formatRelativeTime } from '@/lib/datetime';
import Tooltip from '@/components/Tooltip';
import utc from 'dayjs/plugin/utc';
import { useTranslations } from 'next-intl';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import Social from '@/app/trenchmode/TokenCard/Social';
import { formatNumber } from '@/components/DisplayNumber';
import { useQuery } from '@tanstack/react-query';
import { fetchTokenHolders } from '@/api/spotDetail';
import { useTokenMint } from '@/hooks/use-token-mint';

dayjs.extend(utc);
dayjs.extend(relativeTime);

const SpotDetails = () => {
  const t = useTranslations();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { selectedPool } = useSelectedPool();
  const isMobile = useIsMobile();
  const tokenExplorerLinkMap: Record<string, string> = {
    solana: `https://solscan.io/account/${spotMetaData?.tokenMint}`,
    hyperevm: `https://www.hyperscan.com/token/${spotMetaData?.tokenMint}`,
    hypercore: '',
  };
  // const { id } = useParams<{ id: string }>();
  const { tokenMint: id } = useTokenMint();

  const {
    data: tokenHoldersRes,
    isSuccess: isTokenHoldersSuccess,
    isLoading: isTokenHoldersLoading,
  } = useQuery({
    queryKey: ['token-holders', decodeURIComponent(id)],
    queryFn: ({ queryKey: [, params] }) => fetchTokenHolders(params),
    enabled: !!(id && spotMetaData?.chain === 'solana'),
  });

  // let safeAudit = 0;
  // const totalAudit = 4;
  // if (spotMemeTokenScanInfo?.isFreezable) {
  //   safeAudit++;
  // }
  // if (spotMemeTokenScanInfo?.isMintable) {
  //   safeAudit++;
  // }
  // if (spotMemeTokenScanInfo?.isMutable) {
  //   safeAudit++;
  // }
  // if (spotMemeTokenScanInfo?.lpBurned === 1) {
  //   safeAudit++;
  // }

  // const auditStatus = safeAudit / totalAudit;

  return (
    <div className="flex h-full flex-col">
      {/* {spotMetaData?.isTrenchToken && (
        <div className="flex flex-col gap-4 border-b p-3">
          <h4 className="text-sm">Trench Stats</h4>
          <div className="space-y-4">
            <Row
              label="Audit"
              loading={!spotMemeTokenScanInfo}
              value={
                <Popover>
                  <PopoverTrigger>
                    <div
                      className={cn(
                        'flex cursor-pointer flex-row items-center gap-1 font-sans text-sm transition-all duration-200 hover:brightness-125',
                        auditStatus === 1
                          ? 'text-green-500'
                          : auditStatus >= 0.5
                            ? 'text-[#FFDE06]'
                            : 'text-red-500',
                      )}
                    >
                      {auditStatus === 1 ? (
                        <SafeIcon className="size-4 text-green-500" />
                      ) : auditStatus >= 0.5 ? (
                        <CautionIcon className="size-4 text-[#FFDE06]" />
                      ) : (
                        <UnsafeIcon className="size-4 text-red-500" />
                      )}
                      <span>
                        {auditStatus === 1 ? 'Safe' : auditStatus >= 0.5 ? 'Caution' : 'Unsafe'}
                      </span>
                      <ChevronDown className="size-4" />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="bg-dark-900 flex w-[200px] -translate-x-2 transform flex-col gap-2 p-3">
                    <Row
                      label="Is Freezable"
                      value={
                        <div
                          className={cn(
                            'flex flex-row items-center gap-0.5',
                            spotMemeTokenScanInfo?.isFreezable ? 'text-green-500' : 'text-red-500',
                          )}
                        >
                          {spotMemeTokenScanInfo?.isFreezable ? (
                            <Check className="size-3.5" />
                          ) : (
                            <X className="size-3.5" />
                          )}
                          <span className="font-sans">
                            {spotMemeTokenScanInfo?.isFreezable ? 'Yes' : 'No'}
                          </span>
                        </div>
                      }
                    />
                    <Row
                      label="Is Mintable"
                      value={
                        <div
                          className={cn(
                            'flex flex-row items-center gap-0.5',
                            spotMemeTokenScanInfo?.isMintable ? 'text-green-500' : 'text-red-500',
                          )}
                        >
                          {spotMemeTokenScanInfo?.isMintable ? (
                            <Check className="size-3.5" />
                          ) : (
                            <X className="size-3.5" />
                          )}
                          <span className="font-sans">
                            {spotMemeTokenScanInfo?.isMintable ? 'Yes' : 'No'}
                          </span>
                        </div>
                      }
                    />
                    <Row
                      label="Is Mutable"
                      value={
                        <div
                          className={cn(
                            'flex flex-row items-center gap-0.5',
                            spotMemeTokenScanInfo?.isMutable ? 'text-green-500' : 'text-red-500',
                          )}
                        >
                          {spotMemeTokenScanInfo?.isMutable ? (
                            <Check className="size-3.5" />
                          ) : (
                            <X className="size-3.5" />
                          )}
                          <span className="font-sans">
                            {spotMemeTokenScanInfo?.isMutable ? 'Yes' : 'No'}
                          </span>
                        </div>
                      }
                    />
                    <Row
                      label="LP Burned"
                      value={
                        <div
                          className={cn(
                            'flex flex-row items-center gap-0.5',
                            spotMemeTokenScanInfo?.lpBurned === 1
                              ? 'text-green-500'
                              : 'text-red-500',
                          )}
                        >
                          {spotMemeTokenScanInfo?.lpBurned === 1 ? (
                            <Check className="size-3.5" />
                          ) : (
                            <X className="size-3.5" />
                          )}
                          <span>{numeral(spotMemeTokenScanInfo?.lpBurned).format('0.00%')}</span>
                        </div>
                      }
                    />
                  </PopoverContent>
                </Popover>
              }
            />
            <Row
              label="Snipers Holding"
              loading={!spotMemeTokenScanInfo}
              value={numeral(spotMemeTokenScanInfo?.sniperHolding).format('0.00%')}
            />
            <Row
              label="Top 10 Holders"
              loading={!spotMemeTokenScanInfo}
              value={numeral(spotMemeTokenScanInfo?.top10Holding).format('0.00%')}
            />
            <Row
              label="Dev Holding"
              loading={!spotMemeTokenScanInfo}
              value={numeral(spotMemeTokenScanInfo?.devHolding).format('0.00%')}
            />
            <Row
              label="Insider Holding"
              loading={!spotMemeTokenScanInfo}
              value={numeral(spotMemeTokenScanInfo?.insiderHolding).format('0.00%')}
            />
            <Row
              label="Bot Users"
              loading={!spotMemeTokenScanInfo}
              value={spotMemeTokenScanInfo?.bot}
            />
          </div>
        </div>
      )} */}
      <div
        className={cn(
          'border-white-200 flex flex-col gap-4 border-t p-3',
          isMobile && 'bg-card-gradient mt-2 rounded-lg border',
        )}
      >
        <h4 className="text-sm">{t('Token Details')}</h4>
        <div className="space-y-4">
          {isMobile && spotMetaData?.chain === 'solana' && (
            <Row
              label={t('Socials')}
              loading={!spotMetaData}
              value={
                <div className="flex flex-row items-center gap-2">
                  <Social
                    website={spotMetaData?.website}
                    telegram={spotMetaData?.telegram}
                    twitter={spotMetaData?.twitter}
                  />
                </div>
              }
            />
          )}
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
          {((isTokenHoldersSuccess && tokenHoldersRes?.totalHolders) ||
            (!isTokenHoldersLoading && spotMetaData?.holderCount)) && (
            <Row
              label={t('Holders')}
              loading={!spotMetaData}
              value={formatNumber({
                amount:
                  tokenHoldersRes?.totalHolders ??
                  spotMetaData?.holderCount ??
                  0,
                decimalsCount: 'all',
              })}
            />
          )}
        </div>
      </div>
      {selectedPool && (
        <div className="flex flex-col gap-4 border-t p-3">
          <h4 className="text-sm">{t('Pool Details')}</h4>
          <div className="space-y-4">
            <Row
              label={t('AMM')}
              loading={!selectedPoolData}
              value={
                <div className="flex flex-row items-center gap-2">
                  <DexIcon
                    dex={selectedPoolData?.dex ?? ''}
                    className="size-4"
                  />
                  <span>
                    {selectedPoolData?.dex
                      ? selectedPoolData.dex.charAt(0).toUpperCase() +
                        selectedPoolData.dex.slice(1)
                      : ''}
                  </span>
                </div>
              }
              fontType="sans"
            />
            <Row
              label={t('Created')}
              loading={!selectedPoolData}
              value={
                (selectedPoolData?.creationTime ?? 0) === 0 ? (
                  <span className="text-slate-500">—</span>
                ) : (
                  <Tooltip
                    trigger={
                      <span>
                        {formatRelativeTime(
                          (selectedPoolData?.creationTime ?? 0) * 1000,
                        )}
                      </span>
                    }
                  >
                    <span>
                      {dayjs
                        .unix(selectedPoolData?.creationTime ?? 0)
                        .utc()
                        .format('DD/MM/YYYY HH:mm:ss UTC')}
                    </span>
                  </Tooltip>
                )
              }
              fontType="sans"
            />
            <Row
              label={t('Pair')}
              loading={!selectedPoolData}
              value={
                <div className="flex flex-row items-center gap-2">
                  {selectedPoolData?.address?.startsWith('@') ? (
                    selectedPoolData?.address
                  ) : (
                    <span>
                      {selectedPoolData?.address?.slice(0, 4)}...
                      {selectedPoolData?.address?.slice(-4)}
                    </span>
                  )}
                  <CopyIcon
                    value={selectedPoolData?.address ?? ''}
                    className="text-slate-400"
                  />
                  {!selectedPoolData?.address?.startsWith('@') && (
                    <Link
                      href={`https://solscan.io/account/${selectedPoolData?.address}`}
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
      )}
    </div>
  );
};

export default SpotDetails;
