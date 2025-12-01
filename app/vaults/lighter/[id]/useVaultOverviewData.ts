import { TimeRange } from '@/app/portfolio/types';
import { VaultDetailsResponse } from '@nktkas/hyperliquid';
import { useMemo } from 'react';
import { calculateMaxDrawdown } from './calculateMaxDrawdown';

const getKey = (activeTimeframe: TimeRange) => {
  switch (activeTimeframe) {
    case TimeRange.D1:
      return 'day';
    case TimeRange.D7:
      return 'week';
    case TimeRange.M1:
      return 'month';
    case TimeRange.ALL:
      return 'allTime';
    default:
      return 'allTime';
  }
};

export interface VaultOverviewData {
  apr?: number | string;
  tvl?: number | string;
  vlm?: number | string;
  pnl?: number | string;
  allTimePnl?: number | string;
  leaderCommission?: number | string;
  maxDrawdown?: number | string;
  userMaxDrawdown?: number | string;
}

export interface VaultAboutData {
  vaultAddress?: string;
  leader?: string;
  description?: string;
}

export const useVaultOverviewData = (
  vaultDetail?: VaultDetailsResponse | null,
  activeTimeframe?: TimeRange,
) => {
  const overviewData = useMemo<VaultOverviewData | undefined>(() => {
    if (!vaultDetail || !activeTimeframe) {
      return;
    }

    const dayPortfolio =
      vaultDetail.portfolio.find((item) => item[0] === 'day')?.[1] ?? null;
    const key = getKey(activeTimeframe);
    const currentPortfolio =
      vaultDetail.portfolio.find((item) => item[0] === key)?.[1] ?? null;
    const tvl =
      dayPortfolio?.accountValueHistory[
        dayPortfolio?.accountValueHistory.length - 1
      ][1];

    const allTimePortfolio =
      vaultDetail.portfolio.find((item) => item[0] === 'allTime')?.[1] ?? null;

    return {
      apr: vaultDetail.apr ? vaultDetail.apr : 0,
      tvl: tvl,
      vlm: currentPortfolio?.vlm,
      pnl: currentPortfolio?.pnlHistory[
        currentPortfolio?.pnlHistory.length - 1
      ]?.[1],
      allTimePnl:
        allTimePortfolio?.pnlHistory[
          allTimePortfolio?.pnlHistory.length - 1
        ]?.[1],
      leaderCommission: vaultDetail.leaderCommission,
      maxDrawdown: currentPortfolio
        ? calculateMaxDrawdown(currentPortfolio)
        : undefined,
      userMaxDrawdown: currentPortfolio
        ? calculateMaxDrawdown(
            currentPortfolio,
            vaultDetail.followerState?.vaultEntryTime,
          )
        : undefined,
    };
  }, [vaultDetail, activeTimeframe]);

  const aboutData = useMemo<VaultAboutData>(() => {
    if (!vaultDetail) {
      return {};
    }

    return {
      vaultAddress: vaultDetail.vaultAddress,
      leader: vaultDetail.leader,
      description: vaultDetail.description,
    };
  }, [vaultDetail]);

  return { overviewData, aboutData };
};
