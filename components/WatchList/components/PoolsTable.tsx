import { FC } from 'react';
import DisplayNumber from '@/components/DisplayNumber';
import numeral from 'numeral';
import CopyIcon from '@/components/CopyIcon';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import React, { useMemo } from 'react';
import DataTable from './DataTable';
import { useRouter } from 'next/navigation';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { WatchListPool } from '@/api/watchList';
import PoolTokenCard from '@/components/PoolTokenCard';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import { useIsMobile } from '@/hooks/use-mobile';

const PoolsTable: FC<{
  poolsData: WatchListPool[];
  setIsOpen: (isOpen: boolean) => void;
}> = ({ poolsData, setIsOpen }) => {
  const router = useRouter();
  const isMobile = useIsMobile();

  const columns = useMemo(() => {
    const columns = [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">Pairs</span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: WatchListPool) => {
          return (
            <PoolTokenCard
              imageUrl={row.image_url ?? ''}
              name={row.name}
              symbol={row.symbol}
              dex={row.dex}
              tokenMint={row.token_mint}
              chain={row.chain}
              poolAddress={row.address ?? ''}
              baseSymbol={row.base_symbol}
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
        hidden: true,
        cell: (row: WatchListPool) => {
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
                  amount={row.price_change_24h * 100}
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
            <span className="whitespace-nowrap">Mkt Cap</span>
          </div>
        ),
        skeleton: <MarketSkeleton className="justify-end" />,
        cell: (row: WatchListPool) => {
          return (
            <div className="flex flex-col justify-end font-mono text-sm">
              <span className="text-right">
                {numeral(row.market_cap).format('$0,0.[00]a').toUpperCase()}
              </span>
              <DisplayNumber
                suffix="%"
                amount={row.price_change_24h * 100}
                className="text-right text-xs"
                colored
              />
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: WatchListPool) => {
            return (
              <MobileListSubContentCard
                label="MCAP"
                value={numeral(row.market_cap)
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
              <span className="whitespace-nowrap">Volume</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        hidden: true,
        cell: (row: WatchListPool) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.volume_24h).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: WatchListPool) => {
            return (
              <MobileListSubContentCard
                label="Vol"
                value={numeral(row.volume_24h)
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
            <span className="whitespace-nowrap">Liquidity</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        hidden: true,
        cell: (row: WatchListPool) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.liquidity).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: WatchListPool) => {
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
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">Address</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        hidden: true,
        cell: (row: WatchListPool) => {
          return (
            <div className="flex items-center justify-end gap-2 font-mono text-sm">
              <span className="text-sm">
                {row.address.slice(0, 4)}...{row.address.slice(-4)}
              </span>
              <CopyIcon value={row.address} className="text-slate-400" />
            </div>
          );
        },
        mobile: {
          position: 'bottomRight',
          render: (row: WatchListPool) => {
            return (
              <MobileListSubContentCard
                label="ADR"
                value={`${row.address.slice(0, 4)}...${row.address.slice(-4)}`}
              />
            );
          },
        },
      },
    ];
    return columns;
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <DataTable
        columns={columns}
        data={poolsData}
        onRowClick={(row) => {
          router.push(`/spot/${row.token_mint}?pool=${row.address}`);
          if (isMobile) {
            setIsOpen(false);
          }
        }}
      />
    </div>
  );
};

export default PoolsTable;
