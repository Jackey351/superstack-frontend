import { FC } from 'react';
import DisplayNumber from '@/components/DisplayNumber';
import numeral from 'numeral';
import CopyIcon from '@/components/CopyIcon';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import React, { useMemo } from 'react';
import DataTable from './DataTable';
import { useRouter } from 'next/navigation';
import SpotTokenCard from '@/components/SpotTokenCard';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { WatchListToken } from '@/api/watchList';
import { useIsMobile } from '@/hooks/use-mobile';

const SpotTable: FC<{
  spotsData: WatchListToken[];
  setIsOpen: (isOpen: boolean) => void;
}> = ({ spotsData, setIsOpen }) => {
  const router = useRouter();
  const isMobile = useIsMobile();

  const columns = useMemo(() => {
    const columns = [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">Name</span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: WatchListToken) => {
          return (
            <SpotTokenCard
              imageUrl={row.image_url}
              name={row.name}
              symbol={row.symbol}
              dex=""
              website={row.website}
              telegram={row.telegram}
              twitter={row.twitter}
              tokenMint={row.address}
              chain={row.chain}
              showSocial={false}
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
        cell: (row: WatchListToken) => {
          return (
            <div className="flex flex-col items-end gap-0.5 font-mono text-sm">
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
        skeleton: <DefaultSkeleton className="justify-end" />,
        cell: (row: WatchListToken) => {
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
          render: (row: WatchListToken) => {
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
              <span className="whitespace-nowrap">24h Vol</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        hidden: true,
        cell: (row: WatchListToken) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.volume_24h).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: WatchListToken) => {
            return (
              <MobileListSubContentCard
                label="VOL"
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
        cell: (row: WatchListToken) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.liquidity).format('$0,0.[00]a').toUpperCase()}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: WatchListToken) => {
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
        cell: (row: WatchListToken) => {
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
          render: (row: WatchListToken) => {
            return (
              <MobileListSubContentCard
                label="ADR"
                value={
                  <div className="flex items-center gap-2">
                    <span>
                      {row.address.slice(0, 4)}...{row.address.slice(-4)}
                    </span>
                    <CopyIcon value={row.address} className="text-slate-400" />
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
    <div className="flex h-full flex-col overflow-hidden">
      <DataTable
        columns={columns}
        data={spotsData}
        onRowClick={(row) => {
          switch (row.chain) {
            case 'solana':
              router.push(`/spot/${row.address}`);
              break;
            case 'hypercore':
              router.push(`/hypercore/${row.pair_name}`);
              break;
          }
          if (isMobile) {
            setIsOpen(false);
          }
        }}
      />
    </div>
  );
};

export default SpotTable;
