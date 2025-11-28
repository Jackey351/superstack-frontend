import DisplayNumber from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { FC, useMemo } from 'react';
import { useSearchHistory } from '../context/useSearchHistory';
import VirtualDataTable from './VirtualDataTable';
import { VaultOrStakeSearchTableData } from '../context/useVaultOrStakeData';
import CopyIcon from '@/components/CopyIcon';
import VaultIcon from '@/public/vault.svg';
import StakingIcon from '@/public/validator.svg';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import numeral from 'numeral';

const VaultTable: FC<{
  vaultsData: VaultOrStakeSearchTableData[];
  isLoading: boolean;
  highlightedRowIndex?: number;
  className?: string;
  scrollable?: boolean;
  handleHoverOnRow?: (index: number) => void;
  highlightedSource?: 'hover' | 'keyboard';
}> = ({
  vaultsData,
  isLoading,
  highlightedRowIndex,
  className,
  scrollable = true,
  handleHoverOnRow,
  highlightedSource,
}) => {
  const t = useTranslations();
  const router = useRouter();
  const { addHistory } = useSearchHistory();

  const columns = useMemo(() => {
    return [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">{t('Name')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: VaultOrStakeSearchTableData) => {
          return (
            <div className="flex h-10 items-center gap-3 overflow-hidden text-sm">
              <div className="flex size-8 items-center justify-center rounded-full bg-white/10">
                {row.type === 'vault' ? (
                  <VaultIcon className="size-4" />
                ) : (
                  <StakingIcon className="size-3.5" />
                )}
              </div>
              <span className="truncate text-base">{row.name}</span>
            </div>
          );
        },
        mobile: {
          position: 'topLeft',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('APR')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: VaultOrStakeSearchTableData) => {
          return (
            <DisplayNumber
              amount={row.apr * 100}
              suffix="%"
              colored
              showSign
              className="font-mono text-sm"
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: VaultOrStakeSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="APR"
                value={
                  <DisplayNumber
                    amount={row.apr * 100}
                    suffix="%"
                    colored
                    showSign
                  />
                }
              />
            );
          },
        },
      },
      {
        header: () => {
          return (
            <div className="flex items-center justify-end gap-1">
              <span>{t('TVL')}</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: VaultOrStakeSearchTableData) => {
          return typeof row.tvl === 'number' ? (
            <DisplayNumber
              amount={row.tvl}
              prefix="$"
              className="font-mono text-sm"
            />
          ) : (
            '--'
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: VaultOrStakeSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="TVL"
                value={
                  typeof row.tvl === 'number'
                    ? numeral(row.tvl).format('$0,0.[00]a').toUpperCase()
                    : '--'
                }
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Address')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: VaultOrStakeSearchTableData) => {
          return (
            <div className="flex min-w-[90px] items-center gap-1 font-mono text-sm">
              <span>
                {row.address.slice(0, 4)}...{row.address.slice(-4)}
              </span>
              <CopyIcon value={row.address} className="text-slate-500" />
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: VaultOrStakeSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="ADDR"
                value={`${row.address.slice(0, 4)}...${row.address.slice(-4)}`}
              />
            );
          },
        },
      },
    ];
  }, [t]);

  return (
    <div
      className={cn(
        'flex h-full flex-col',
        scrollable && 'overflow-hidden',
        className,
      )}
    >
      <VirtualDataTable
        isSearchTable={true}
        scrollable={scrollable}
        columns={columns}
        data={vaultsData}
        isLoading={isLoading}
        highlightedRowIndex={highlightedRowIndex}
        handleHoverOnRow={handleHoverOnRow}
        highlightedSource={highlightedSource}
        gridTemplateColumns={`35% 20% 20% 25%`}
        onRowClick={(row) => {
          if (row.type === 'vault') {
            router.push(`/vaults/${row.address}`);
          } else {
            router.push(`/staking?query=${row.address}`);
          }
          addHistory({
            type: row.type,
            url:
              row.type === 'vault'
                ? `/vaults/${row.address}`
                : `/staking?query=${row.address}`,
            title: row.name,
          });
        }}
      />
    </div>
  );
};

export default VaultTable;
