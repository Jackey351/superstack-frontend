'use client';

import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Hex } from 'viem';
import { usePerpsPortfolioData } from '../hooks/usePerpsPortfolioData';
import { useQueryPerpsPortfolio } from '../hooks/useQueryPerpsPortfolio';
import { useQuerySpotPortfolio } from '../hooks/useQuerySpotPortfolio';
import { useQueryVaultsPortfolio } from '../hooks/useQueryVaultsPortfolio';
import { useSpotPortfolioData } from '../hooks/useSpotPortfolioData';
import { useVaultsPortfolioData } from '../hooks/useVaultsPortfolioData';
import { PortfolioTab, TimeRange } from '../types';
import { ChartSection } from './Chart/ChartSection';
import Header from './Header';
import { Performance } from './Performance/Performance';
import Table from './Table/Table';

export const portfolioTabAtom = atom<PortfolioTab>('spot');

export const PortfolioPage = () => {
  const { wallet } = useActiveWallet();
  const searchParams = useSearchParams();

  const [activeTimeframe, setActiveTimeframe] = useState<TimeRange>(
    TimeRange.H1,
  );

  const [type, setType] = useAtom(portfolioTabAtom);
  const router = useRouter();

  // Handle URL parameter and localStorage sync
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'spot' || tabParam === 'perps' || tabParam === 'vaults') {
      setType(tabParam);
      return;
    }

    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('portfolio-type');
      if (stored === 'spot' || stored === 'perps' || stored === 'vaults') {
        setType(stored);
      }
    }
  }, [searchParams, setType]);

  const perpsPortfolioData = usePerpsPortfolioData({
    ethereumAddress: wallet?.ethereumAddress as Hex,
    enabled: !!wallet?.ethereumAddress,
  });

  const spotPortfolioData = useSpotPortfolioData({
    ethereumAddress: wallet?.ethereumAddress as Hex,
    enabled: !!wallet?.ethereumAddress,
  });

  const vaultsPortfolioData = useVaultsPortfolioData({
    ethereumAddress: wallet?.ethereumAddress as Hex,
    enabled: !!wallet?.ethereumAddress,
  });

  const perpsPortfolioStats = useQueryPerpsPortfolio(activeTimeframe, {
    enabled: type === 'perps',
  });

  const spotPortfolioStats = useQuerySpotPortfolio(activeTimeframe, {
    enabled: type === 'spot',
  });

  const vaultsPortfolioStats = useQueryVaultsPortfolio(activeTimeframe, {
    enabled: type === 'vaults',
  });

  const { chartData, chartDataIsLoading } = useMemo(() => {
    if (type === 'perps') {
      return {
        chartData: perpsPortfolioStats.data,
        chartDataIsLoading: perpsPortfolioStats.isLoading,
      };
    }
    if (type === 'spot') {
      return {
        chartData: spotPortfolioStats.data,
        chartDataIsLoading: spotPortfolioStats.isLoading,
      };
    }
    if (type === 'vaults') {
      return {
        chartData: vaultsPortfolioStats.data,
        chartDataIsLoading: vaultsPortfolioStats.isLoading,
      };
    }
    return {};
  }, [type, perpsPortfolioStats, spotPortfolioStats, vaultsPortfolioStats]);

  const currentAccountValue = useMemo(() => {
    if (type === 'perps') {
      return perpsPortfolioData.data?.accountValue;
    }
    if (type === 'spot') {
      return spotPortfolioData.data?.accountValue;
    }
    if (type === 'vaults') {
      return vaultsPortfolioData.data?.accountValue;
    }
    return;
  }, [
    type,
    perpsPortfolioData.data?.accountValue,
    spotPortfolioData.data?.accountValue,
    vaultsPortfolioData.data?.accountValue,
  ]);

  // If the user is not a subaccount, change the type to spot
  useEffect(() => {
    if (wallet?.isHyperliquidSubAccountEthereumAddress && type === 'vaults') {
      router.push('/portfolio?tab=spot');
    }
    if (wallet?.isHyperliquidVaultEthereumAddress) {
      router.push('/portfolio?tab=perps');
    }
  }, [
    wallet?.isHyperliquidSubAccountEthereumAddress,
    wallet?.isHyperliquidVaultEthereumAddress,
    type,
    router,
  ]);

  return (
    <div
      className={cn(
        'mx-auto flex h-[150vh] w-full max-w-[1320px] flex-1 flex-col gap-[17px] overflow-hidden px-4 pt-4 pb-4 sm:pt-6 md:h-full',
        'portfolio-height',
      )}
    >
      <Header
        setType={setType}
        type={type}
        activeTimeframe={activeTimeframe}
        setActiveTimeframe={setActiveTimeframe}
      />
      <div className="flex flex-col items-center gap-4 overflow-hidden overflow-visible md:flex-row md:items-stretch">
        <Performance
          type={type}
          perpsPortfolioData={perpsPortfolioData}
          spotPortfolioData={spotPortfolioData}
          vaultsPortfolioData={vaultsPortfolioData}
          activeTimeRange={activeTimeframe as TimeRange}
        />
        <div className="border-white-200 bg-card-gradient flex h-70 w-full flex-1 flex-col gap-4 rounded-lg border">
          <ChartSection
            type={type}
            withCurrentAccountValue={type !== 'vaults'}
            loading={chartDataIsLoading ?? true}
            data={chartData}
            currentAccountValue={currentAccountValue}
          />
        </div>
      </div>
      <Table type={type} />
    </div>
  );
};
