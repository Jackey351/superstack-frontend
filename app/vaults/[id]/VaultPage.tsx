'use client';

import VaultActionsModal from '@/app/vaults/components/VaultActions';
import { VaultActionsType } from '@/app/vaults/components/VaultActions/context/types';
import PerpsTradingTables from '@/components/TradingTables/PerpsTradingTables';
import { PerpsTableProvider } from '@/components/TradingTables/context/PerpsTradingTablesContext';
import {
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '@/components/TradingTables/context/types';
import { Button } from '@/components/ui/button';
import { useQueryVaultDetail } from '@/context/vault/hyperliquid/hooks/useQueryVaultDetail';
import { useActiveWallet } from '@/context/wallet';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Overview, OverviewTab } from '../components/VaultDetail/Overview';
import { VaultSummary } from '../components/VaultDetail/VaultSummary';
import { ChartSection } from '../components/VaultDetail/Chart/ChartSection';
import { TimeRange } from '@/app/portfolio/types';
import { useQueryVaultPortfolio } from '@/app/vaults/hooks/useQueryVaultPortfolio';
import { HLP_VAULT_ADDRESS } from '@/constants';
import { useVaultOverviewData } from './useVaultOverviewData';
import { OverviewContent } from './OverviewContent';
import { AboutContent } from './AboutContent';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';

export const VaultPage = ({ vaultAddress }: { vaultAddress: string }) => {
  const t = useTranslations();

  const [activeTableTab, setActiveTableTab] = useState(
    TradingTablesTabs.Positions,
  );

  const { wallet } = useActiveWallet();
  const {
    data: vaultDetail,
    isLoading,
    refetch: refetchVaultDetail,
  } = useQueryVaultDetail(
    {
      userAddress: wallet?.ethereumAddress ?? undefined,
      vaultAddress,
    },
    {
      enabled: Boolean(wallet?.ethereumAddress),
    },
  );
  const [activeTimeframe, setActiveTimeframe] = useState<TimeRange | undefined>(
    TimeRange.D1,
  );
  const { data, isLoading: isLoadingPortfolio } = useQueryVaultPortfolio(
    vaultAddress as `0x${string}`,
    activeTimeframe ?? TimeRange.D1,
  );
  const { overviewData, aboutData } = useVaultOverviewData(
    vaultDetail,
    activeTimeframe,
  );

  useEffect(() => {
    const handleRefetchVaultDetail = (
      event: CustomEvent<{ vaultAddress: string }>,
    ) => {
      if (event.detail.vaultAddress !== vaultAddress) {
        return;
      }
      setTimeout(() => {
        refetchVaultDetail();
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
  }, [refetchVaultDetail, vaultAddress]);

  const tabs = useMemo(
    () => [
      {
        key: OverviewTab.OVERVIEW,
        label: t('Overview'),
        content: <OverviewContent data={overviewData} isLoading={isLoading} />,
      },
      {
        key: OverviewTab.ABOUT,
        label: t('About'),
        content: <AboutContent data={aboutData} isLoading={isLoading} />,
      },
    ],
    [t, overviewData, isLoading, aboutData],
  );

  return (
    <div
      className={cn(
        'mx-auto flex h-full w-full flex-col',
        'px-4 pt-4 pb-4',
        'max-w-[1320px] flex-1',
        'sm:pt-6',
        // 'portfolio-height',
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex min-h-9 cursor-pointer items-center gap-2">
          <Link
            href={
              vaultAddress === HLP_VAULT_ADDRESS ? '/vaults' : '/vaults/users'
            }
            className="text-slate-500"
          >
            <div className="group p-1">
              <ArrowLeft className="size-4.5 transition-colors duration-200 group-hover:text-slate-50" />
            </div>
          </Link>
          <span className="text-2xl">
            {isLoading ? (
              <DefaultSkeleton className="h-6 w-24" />
            ) : (
              vaultDetail?.name
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {vaultDetail && vaultDetail.followerState && (
            <VaultActionsModal
              initialVaultAddress={vaultDetail?.vaultAddress}
              trigger={
                <Button variant="secondary" className="h-9 px-3 font-medium">
                  {t('Withdraw')}
                </Button>
              }
              type={VaultActionsType.Withdraw}
            />
          )}
          {vaultDetail && !!wallet?.isHyperliquidMainEthereumAddress && (
            <VaultActionsModal
              initialVaultAddress={vaultDetail?.vaultAddress}
              trigger={
                <Button className="h-9 px-3 font-medium">{t('Deposit')}</Button>
              }
              type={VaultActionsType.Deposit}
            />
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-4 md:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          <VaultSummary
            isLoading={isLoading}
            equity={vaultDetail?.followerState?.vaultEquity}
            pnl={vaultDetail?.followerState?.pnl}
          />
          <Overview tabs={tabs} />
        </div>
        <div className="flex-1">
          <div className="border-white-200 bg-card-gradient flex h-full min-h-[400px] w-full flex-col gap-4 rounded-lg border md:min-h-[unset]">
            <ChartSection
              type="vault"
              activeTimeframe={activeTimeframe}
              setActiveTimeframe={setActiveTimeframe}
              data={data}
              isLoading={isLoadingPortfolio}
            />
          </div>
        </div>
      </div>

      <PerpsTableProvider
        source={PerpsTradingTablesSource.VaultDetail}
        activeTab={activeTableTab}
        setActiveTab={setActiveTableTab}
        walletAddress={vaultAddress}
        vaultChildAddresses={
          vaultDetail?.relationship.type === 'parent'
            ? vaultDetail?.relationship.data.childAddresses
            : []
        }
      >
        <PerpsTradingTables
          // useOuterScroll
          useVirtualList
          className="mt-4 h-full min-h-[calc(100vh-100px)] flex-1 [@media(min-height:888px)]:!min-h-[400px]"
        />
      </PerpsTableProvider>
    </div>
  );
};
