import { useTranslations } from 'next-intl';
import { FC } from 'react';
import { PortfolioData, PortfolioTab, TimeRange } from '../../types';
import FeeDescriptionRow from './FeeDescriptionRow';
import { AmountRow, DateRow, PnlRow } from './PerformanceRows';
import { getTimeRangeLabel } from './utils';

const PerpsRows = ({
  portfolioData,
  activeTimeRange,
}: {
  portfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  activeTimeRange: TimeRange;
}) => {
  const t = useTranslations();
  const data = portfolioData?.data;
  const isLoading = !data || portfolioData?.isLoading;

  return (
    <>
      <AmountRow
        label={t('Perps Account Value')}
        value={data?.accountValue}
        isLoading={isLoading}
      />
      <PnlRow
        type="perpsAccount"
        volumeViews={data?.volumeViews}
        initTimeRange={activeTimeRange}
        label={
          activeTimeRange === TimeRange.ALL
            ? t('All PnL')
            : `${getTimeRangeLabel(activeTimeRange)} ${t('PnL')}`
        }
        isLoading={isLoading}
      />
      <AmountRow
        label={
          activeTimeRange === TimeRange.ALL
            ? t('All Volume')
            : `${getTimeRangeLabel(activeTimeRange)} ${t('Volume')}`
        }
        value={data?.volumeViews?.[activeTimeRange].volume ?? 0}
        isLoading={isLoading}
        colored
      />
      <FeeDescriptionRow type="perps" />
      <DateRow
        value={data?.lastTxnTimestamp}
        label={t('Last Txn Date')}
        isLoading={isLoading}
      />
    </>
  );
};

const SpotRows = ({
  portfolioData,
  activeTimeRange,
}: {
  portfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  activeTimeRange: TimeRange;
}) => {
  const t = useTranslations();
  const data = portfolioData?.data;
  const isLoading = !data || portfolioData?.isLoading;
  return (
    <>
      <AmountRow
        label={t('Crypto Account Value')}
        value={data?.accountValue}
        isLoading={isLoading}
      />
      <PnlRow
        type="spotAccount"
        initTimeRange={activeTimeRange}
        volumeViews={data?.volumeViews}
        label={
          activeTimeRange === TimeRange.ALL
            ? t('All PnL')
            : `${getTimeRangeLabel(activeTimeRange)} ${t('PnL')}`
        }
        isLoading={isLoading}
      />
      <AmountRow
        label={
          activeTimeRange === TimeRange.ALL
            ? t('All Volume')
            : `${getTimeRangeLabel(activeTimeRange)} ${t('Volume')}`
        }
        value={data?.volumeViews?.[activeTimeRange].volume ?? 0}
        isLoading={isLoading}
        colored
      />
      <FeeDescriptionRow type="spot" />
      <DateRow
        value={data?.lastTxnTimestamp}
        label={t('Last Txn Date')}
        isLoading={isLoading}
      />
    </>
  );
};

const VaultsRows = ({
  portfolioData,
  activeTimeRange,
}: {
  portfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  activeTimeRange: TimeRange;
}) => {
  const t = useTranslations();
  const data = portfolioData?.data;

  const isLoading = data === null || portfolioData?.isLoading;
  return (
    <>
      <AmountRow
        label={t('Vaults Account Value')}
        value={data?.accountValue}
        isLoading={isLoading}
      />
      <PnlRow
        type="vaultsAccount"
        initTimeRange={activeTimeRange}
        volumeViews={data?.volumeViews}
        label={
          activeTimeRange === TimeRange.ALL
            ? t('All PnL')
            : `${getTimeRangeLabel(activeTimeRange)} ${t('PnL')}`
        }
        isLoading={isLoading}
      />
      <DateRow
        value={data?.lastTxnTimestamp}
        label={t('Last Txn Date')}
        isLoading={isLoading}
      />
    </>
  );
};

export const Performance: FC<{
  type: PortfolioTab;
  perpsPortfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  spotPortfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  vaultsPortfolioData: {
    data: PortfolioData | null;
    isLoading: boolean;
  };
  activeTimeRange: TimeRange;
  loading?: boolean;
}> = ({
  type,
  spotPortfolioData,
  perpsPortfolioData,
  activeTimeRange,
  vaultsPortfolioData,
}) => {
  const t = useTranslations();

  return (
    <div className="border-white-200 bg-card-gradient flex h-70 w-full flex-1 flex-col rounded-xl border">
      <h2 className="flex items-center justify-between gap-1 p-4">
        <span className="text-base">{t('Performance')}</span>
      </h2>
      <div className="flex flex-col gap-5 overflow-x-auto p-4 pt-0">
        {type === 'spot' && (
          <SpotRows
            portfolioData={spotPortfolioData}
            activeTimeRange={activeTimeRange}
          />
        )}
        {type === 'perps' && (
          <PerpsRows
            portfolioData={perpsPortfolioData}
            activeTimeRange={activeTimeRange}
          />
        )}
        {type === 'vaults' && (
          <VaultsRows
            portfolioData={vaultsPortfolioData}
            activeTimeRange={activeTimeRange}
          />
        )}
      </div>
    </div>
  );
};

export default Performance;
