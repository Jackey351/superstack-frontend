'use client';
import Social from '@/app/trenchmode/TokenCard/Social';
import CopyIcon from '@/components/CopyIcon';
import DisplayNumber from '@/components/DisplayNumber';
import { useQueryPerpDetail } from '@/context/hyperliquid/useQueryPerpsData';
import { useIsMobile } from '@/hooks/use-mobile';
import { getExternalAddressLink } from '@/lib/utils';
import OpenInNewIcon from '@/public/open_in_new.svg';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import numeral from 'numeral';
import { useContext, useMemo } from 'react';
import { PerpsContext } from '../../store/perps';
import { usePerpsDetails } from '../../store/perps/usePerpsDetails';
import { Row } from './components/Row';
import { useTradingPageContext } from '../../context';

dayjs.extend(relativeTime);

const PerpsDetails = () => {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const perpsDetails = usePerpsDetails();
  const { universe } = useContext(PerpsContext);
  const { currentPayToken } = useTradingPageContext();

  const { data: tokenDetails } = useQueryPerpDetail({
    refetchOnMount: false,
    enabled: !!universe,
    select: (data) => {
      return data[universe?.name ?? ''] ?? undefined;
    },
  });

  const externalAddressLink = useMemo(
    () =>
      getExternalAddressLink(
        tokenDetails?.info?.network ?? undefined,
        tokenDetails?.info?.address ?? undefined,
      ),
    [tokenDetails?.info?.network, tokenDetails?.info?.address],
  );

  const classNames = {
    labelClassName: 'text-sm',
    valueClassName: 'text-[13px]',
  };

  return (
    <div
      className={`border-white-200 h-full ${isMobile ? 'mt-2' : 'border-t'}`}
    >
      <div
        className={`flex flex-col gap-3 p-3 pb-4 ${isMobile ? 'bg-card-gradient border-white-200 rounded-lg border' : ''}`}
      >
        <h4 className="text-sm">{t('Perps Overview')}</h4>
        <div className="mt-1 space-y-4">
          <Row
            label={t('Account Value')}
            loading={!perpsDetails}
            value={numeral(perpsDetails?.totalCollateral).format('$0,0.00')}
            {...classNames}
          />
          <Row
            label={t('Available to Trade')}
            labelClassName="text-sm"
            valueClassName="text-[13px] text-slate-50"
            value={numeral(currentPayToken.balanceInUSD).format('$0,0.00')}
          />
          <Row
            label={t('Unrealized PnL')}
            loading={!perpsDetails}
            value={
              <DisplayNumber
                amount={perpsDetails?.unrealizedPnl}
                colored
                showLTSign={false}
                prefix="$"
              />
            }
            {...classNames}
          />
          <Row
            label={t('Cross Margin Ratio')}
            loading={!perpsDetails}
            value={
              <DisplayNumber
                amount={perpsDetails?.marginFraction * 100}
                colored
                showLTSign={false}
                suffix="%"
              />
            }
            {...classNames}
          />
          <Row
            label={t('Maintenance Margin')}
            loading={!perpsDetails}
            value={numeral(perpsDetails?.maintenanceMarginReq).format(
              '$0,0.00',
            )}
            {...classNames}
          />
          <Row
            label={t('Cross Account Leverage')}
            loading={!perpsDetails}
            value={
              perpsDetails?.crossAccountLeverage
                ? `${numeral(perpsDetails.crossAccountLeverage).format('0.00')}x`
                : '-'
            }
            {...classNames}
          />
        </div>
      </div>

      {/* ... existing code for Token Details ... */}
      {!isMobile && <div className="h-px bg-white/4" />}
      <div
        className={`flex flex-col gap-4 p-3 ${isMobile ? 'bg-card-gradient border-white-200 mt-2 rounded-lg border' : ''}`}
      >
        <div className="text-sm">{t('Token Details')}</div>
        <div className="space-y-4">
          <Row
            label={t('Liquidity')}
            loading={!tokenDetails}
            value={numeral(tokenDetails?.state.liquidity)
              .format('$0.00a')
              .toUpperCase()}
          />
          {Number(tokenDetails?.state?.market_cap ?? 0) > 0 && (
            <Row
              label={t('Market Cap')}
              loading={!tokenDetails}
              value={numeral(tokenDetails?.state.market_cap)
                .format('$0.00a')
                .toUpperCase()}
            />
          )}
          {Number(tokenDetails?.state?.fdv ?? 0) > 0 && (
            <Row
              label={t('FDV')}
              loading={!tokenDetails}
              value={numeral(tokenDetails?.state.fdv)
                .format('$0.00a')
                .toUpperCase()}
            />
          )}
          {typeof tokenDetails?.info.circulating_supply === 'string' && (
            <Row
              label={t('Circulating Supply')}
              loading={!tokenDetails}
              value={`${numeral(tokenDetails?.info.circulating_supply)
                .format(`0.00a`)
                .toUpperCase()} ${universe?.displaySymbol}`}
            />
          )}
          {typeof tokenDetails?.info.total_supply === 'string' && (
            <Row
              label={t('Total Supply')}
              loading={!tokenDetails}
              value={`${numeral(tokenDetails?.info.total_supply)
                .format(`0.00a`)
                .toUpperCase()} ${universe?.displaySymbol}`}
            />
          )}
          {tokenDetails?.info?.address && (
            <Row
              label={t('Address')}
              loading={!tokenDetails}
              value={
                <div className="flex flex-row items-center gap-2">
                  <span>
                    {tokenDetails?.info?.address?.slice(0, 4)}...
                    {tokenDetails?.info?.address?.slice(-4)}
                  </span>
                  <CopyIcon
                    value={tokenDetails?.info?.address ?? ''}
                    className="text-slate-400"
                  />
                  {externalAddressLink && (
                    <Link href={externalAddressLink} target="_blank">
                      <OpenInNewIcon className="size-4.5 text-slate-400 transition-colors duration-200 hover:text-slate-50" />
                    </Link>
                  )}
                </div>
              }
            />
          )}
          {tokenDetails?.info?.socials && (
            <Row
              label={t('Socials')}
              loading={!tokenDetails}
              value={
                <Social
                  website={tokenDetails?.info?.socials.website}
                  telegram={tokenDetails?.info?.socials.telegram}
                  twitter={tokenDetails?.info?.socials.x}
                />
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default PerpsDetails;
