'use client';

import { TimeRange } from '@/app/portfolio/types';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { useQueryHyperbeatVault } from '@/context/vault/hyperbeat/hooks/useQueryHyperbeatVault';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChartSection } from '../../components/VaultDetail/Chart/ChartSection';
import { Overview, OverviewTab } from '../../components/VaultDetail/Overview';
import { VaultSummary } from '../../components/VaultDetail/VaultSummary';
import { AboutContent } from './AboutContent';
import { OverviewContent } from './OverviewContent';
import { useParams } from 'next/navigation';
import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';
import { HyperbeatVaultTableProvider } from '@/components/TradingTables/context/HyperbeatVaultTablesContext';
import { HyperbeatVaultTables } from '@/components/TradingTables/HyperbeatVaultTables';
import { TradingTablesTabs } from '@/components/TradingTables/context/types';
import BigNumber from 'bignumber.js';
import VaultActionsModal from '../../components/VaultActions';
import { Button } from '@/components/ui/button';
import { VaultActionsType } from '../../components/VaultActions/context/types';
import { useActiveWallet } from '@/context/wallet';
import { useQuery } from '@tanstack/react-query';
import { fetchHyperbeatVaultHistoricalTvl } from '@/api/hyperbeat';

export const HyperbeatDetailPage = ({
  vaultAddress,
}: {
  vaultAddress: string;
}) => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const { id } = useParams<{ id: string }>();
  const isDnToken = useMemo(() => {
    return ['dnHYPE', 'dnPUMP'].includes(
      hyperbeatVaultsContractMap
        .entries()
        .find(([address]) => id.toLowerCase() === address.toLowerCase())?.[1]
        ?.key ?? '',
    );
  }, [id]);

  const [activeTableTab, setActiveTableTab] = useState(
    TradingTablesTabs.Positions,
  );

  const {
    data: hyperbeatVaultDetail,
    isLoading: isLoadingHyperbeatVaultDetail,
  } = useQueryHyperbeatVault(vaultAddress);

  const [activeTimeframe, setActiveTimeframe] = useState<TimeRange>();

  useEffect(() => {
    const handleRefetchVaultDetail = (
      event: CustomEvent<{ vaultAddress: string }>,
    ) => {
      if (event.detail.vaultAddress !== vaultAddress) {
        return;
      }
      setTimeout(() => {
        // refetchVaultDetail();
      }, 1000);
    };
    window.addEventListener(
      'refetch-vault-detail',
      handleRefetchVaultDetail as EventListener,
    );
    return () => {
      window.removeEventListener(
        'refetch-vault-detail',
        handleRefetchVaultDetail as EventListener,
      );
    };
  }, [vaultAddress]);

  const tabs = useMemo(
    () => [
      {
        key: OverviewTab.OVERVIEW,
        label: t('Overview'),
        content: (
          <OverviewContent
            isDnToken={isDnToken}
            data={hyperbeatVaultDetail ?? undefined}
            isLoading={isLoadingHyperbeatVaultDetail}
          />
        ),
      },
      {
        key: OverviewTab.ABOUT,
        label: t('About'),
        content: (
          <AboutContent
            data={hyperbeatVaultDetail}
            isLoading={isLoadingHyperbeatVaultDetail}
          />
        ),
      },
    ],
    [t, isDnToken, hyperbeatVaultDetail, isLoadingHyperbeatVaultDetail],
  );

  const { data: historicalTvlData, isLoading: isLoadingHistoricalTvl } =
    useQuery({
      queryKey: ['hyperbeat-vault-historical-tvl', vaultAddress!],
      queryFn: ({ queryKey: [, vaultAddress] }) =>
        fetchHyperbeatVaultHistoricalTvl(vaultAddress),
      enabled: !!vaultAddress,
    });

  const chartData = useMemo(() => {
    return {
      apyHistory: {
        data:
          hyperbeatVaultDetail?.history?.fullAPYHistory?.filter(
            (item) => item.apy_30d !== null && item.apy_30d !== undefined,
          ) ?? [],
        currentData: [
          +new Date(),
          hyperbeatVaultDetail?.apyInPercentage ?? 0,
        ] as [number, number],
        isLoading: isLoadingHyperbeatVaultDetail,
      },
      fundingRateHistory: {
        id: hyperbeatVaultDetail?.vaultInfo?.symbol ?? '',
      },
      tvlHistory: {
        vaultAddress: vaultAddress,
        data: historicalTvlData ?? [],
        isLoading:
          isLoadingHistoricalTvl ||
          (isDnToken ? isLoadingHyperbeatVaultDetail : false),
        strategyToken: isDnToken
          ? hyperbeatVaultDetail?.vaultInfo?.symbol
          : undefined,
      },
    };
  }, [
    isDnToken,
    vaultAddress,
    hyperbeatVaultDetail,
    isLoadingHyperbeatVaultDetail,
    historicalTvlData,
    isLoadingHistoricalTvl,
  ]);

  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        'px-4 pt-4 pb-4',
        'max-w-[1320px] flex-1',
        'sm:pt-6',
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex min-h-9 cursor-pointer items-center gap-2">
          <Link href="/vaults" className="text-slate-500">
            <div className="group p-1">
              <ArrowLeft className="size-4.5 transition-colors duration-200 group-hover:text-slate-50" />
            </div>
          </Link>
          <span className="text-2xl">
            {isLoadingHyperbeatVaultDetail ? (
              <DefaultSkeleton className="h-6 w-24" />
            ) : (
              hyperbeatVaultDetail?.vaultInfo?.name
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {hyperbeatVaultDetail &&
            !!wallet?.isHyperliquidMainEthereumAddress &&
            BigNumber(hyperbeatVaultDetail.balance?.native ?? 0).isGreaterThan(
              0,
            ) && (
              <VaultActionsModal
                initialVaultAddress={vaultAddress}
                trigger={
                  <Button variant="secondary" className="h-9 px-3 font-medium">
                    {t('Withdraw')}
                  </Button>
                }
                type={VaultActionsType.HyperbeatWithdraw}
              />
            )}
          {hyperbeatVaultDetail &&
            !!wallet?.isHyperliquidMainEthereumAddress && (
              <VaultActionsModal
                initialVaultAddress={vaultAddress}
                trigger={
                  <Button className="h-9 px-3 font-medium">
                    {t('Deposit')}
                  </Button>
                }
                type={VaultActionsType.HyperbeatDeposit}
              />
            )}
        </div>
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 md:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          <VaultSummary
            isLoading={isLoadingHyperbeatVaultDetail}
            equity={hyperbeatVaultDetail?.balance?.usd}
            pnl={hyperbeatVaultDetail?.yieldEarned?.total_yield_usd}
          />
          <Overview tabs={tabs} />
        </div>
        <div className="flex-1">
          <div className="border-white-200 bg-card-gradient flex h-full min-h-[400px] w-full flex-col gap-4 rounded-lg border md:min-h-[unset]">
            <ChartSection
              type={isDnToken ? 'hyperbeatDnToken' : 'hyperbeatVault'}
              activeTimeframe={activeTimeframe}
              setActiveTimeframe={setActiveTimeframe}
              data={chartData}
              isLoading={isLoadingHyperbeatVaultDetail}
            />
          </div>
        </div>
      </div>

      <HyperbeatVaultTableProvider
        vaultDetail={hyperbeatVaultDetail}
        vaultDetailLoading={isLoadingHyperbeatVaultDetail}
        activeTab={activeTableTab}
        isDnToken={isDnToken}
        setActiveTab={setActiveTableTab}
      >
        <HyperbeatVaultTables className="mt-4 h-full min-h-[400px] flex-1" />
      </HyperbeatVaultTableProvider>
    </div>
  );
};
