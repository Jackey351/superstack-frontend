import { FC } from 'react';
import DisplayNumber from '@/components/DisplayNumber';
import numeral from 'numeral';
import { SearchPoolsData } from '@/api/markets';
import CopyIcon from '@/components/CopyIcon';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import React, { useMemo } from 'react';
import DataTable from './DataTable';
import { useRouter } from 'next/navigation';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { formatRelativeTime } from '@/lib/datetime';
import { useSearchHistory } from '../context/useSearchHistory';
import PoolTokenCard from '@/components/PoolTokenCard';
import { cn } from '@/lib/utils';

const PoolsTable: FC<{
  poolsData: Array<SearchPoolsData>;
  isLoading: boolean;
  highlightedRowIndex?: number;
  className?: string;
  scrollable?: boolean;
  handleHoverOnRow?: (index: number) => void;
  highlightedSource?: 'hover' | 'keyboard';
}> = ({
  poolsData,
  isLoading,
  highlightedRowIndex,
  className,
  scrollable = true,
  handleHoverOnRow,
  highlightedSource,
}) => {
  const router = useRouter();
  const { addHistory } = useSearchHistory();

  const columns = useMemo(() => {
    const columns = [
      {
        header: () => (
          <div className="flex w-full items-center justify-start gap-1">
            <span className="whitespace-nowrap">Pairs</span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <PoolTokenCard
              imageUrl={row.imageUrl ?? ''}
              name={row.name}
              symbol={row.symbol}
              dex={row.dex}
              tokenMint={row.tokenMint}
              chain={row.chain}
              poolAddress={row.address ?? ''}
              baseSymbol={row.baseSymbol}
              hideSubAvatar={true}
            />
          );
        },
        mobile: {
          position: 'topLeft',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">Price</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <div className="flex flex-col items-end font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.price}
                className="text-right text-sm"
              />
              <div className="flex items-center gap-1">
                <span className="text-xs whitespace-nowrap text-slate-500 uppercase md:hidden">
                  24H
                </span>
                <DisplayNumber
                  suffix="%"
                  amount={row.priceChange24h * 100}
                  className="text-right text-xs"
                  colored
                />
              </div>
            </div>
          );
        },
        mobile: {
          position: 'topRight',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">Liquidity</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.liquidity).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchPoolsData) => {
            return (
              <MobileListSubContentCard
                label="LIQ"
                value={numeral(row.liquidity)
                  .format('$0,0.[00]a')
                  .toUpperCase()}
              />
            );
          },
        },
      },
      {
        header: () => {
          return (
            <div className="flex items-center justify-end gap-1">
              <span className="whitespace-nowrap">24H Vol</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.volume24h).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchPoolsData) => {
            return (
              <MobileListSubContentCard
                label="VOL"
                value={numeral(row.volume24h)
                  .format('$0,0.[00]a')
                  .toUpperCase()}
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">Created</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <div className="flex min-w-[90px] justify-end font-sans text-sm">
              {(row.creationTime || 0) > 0 ? (
                formatRelativeTime(row.creationTime * 1000)
              ) : (
                <span className="text-slate-500">—</span>
              )}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchPoolsData) => {
            return (
              <MobileListSubContentCard
                label="MC"
                value={numeral(row.marketCap)
                  .format('$0,0.[00]a')
                  .toUpperCase()}
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">Address</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchPoolsData) => {
          return (
            <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
              {row.address
                ? `${row.address.slice(0, 4)}...${row.address.slice(-4)}`
                : '-'}
              <CopyIcon value={row.address ?? ''} className="text-slate-400" />
            </div>
          );
        },
        mobile: {
          position: 'bottomRight',
          render: (row: SearchPoolsData) => {
            return (
              <MobileListSubContentCard
                label="ADR"
                value={
                  <div className="flex items-center gap-2">
                    <span>
                      {row.address
                        ? `${row.address.slice(0, 4)}...${row.address.slice(-4)}`
                        : '-'}
                    </span>
                    <CopyIcon
                      value={row.address ?? ''}
                      className="text-slate-400"
                    />
                  </div>
                }
              />
            );
          },
        },
      },
    ];
    return columns;
  }, []);

  return (
    <div
      className={cn(
        'flex h-full flex-col',
        scrollable && 'overflow-hidden',
        className,
      )}
    >
      <DataTable
        isSearchTable={true}
        scrollable={scrollable}
        columns={columns}
        data={poolsData}
        isLoading={isLoading}
        highlightedRowIndex={highlightedRowIndex}
        handleHoverOnRow={handleHoverOnRow}
        highlightedSource={highlightedSource}
        onRowClick={(row) => {
          router.push(`/spot/${row.tokenMint}?pool=${row.address}`);
          addHistory({
            type: 'spot',
            image: row.imageUrl ?? undefined,
            title: `${row.symbol} / ${row.baseSymbol}`,
            url: `/spot/${row.tokenMint}?pool=${row.address}`,
          });
        }}
      />
    </div>
  );
};

export default PoolsTable;
