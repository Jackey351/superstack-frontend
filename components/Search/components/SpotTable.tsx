import { SearchSpotData } from '@/api/markets';
import CopyIcon from '@/components/CopyIcon';
import DisplayNumber from '@/components/DisplayNumber';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import SpotTokenCard from '@/components/SpotTokenCard';
import { cn, getDisplaySymbolAndName } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import numeral from 'numeral';
import { FC, useMemo } from 'react';
import { useSearchHistory } from '../context/useSearchHistory';
import VirtualDataTable from './VirtualDataTable';

const SpotTable: FC<{
  spotsData: SearchSpotData[];
  isLoading: boolean;
  highlightedRowIndex?: number;
  className?: string;
  scrollable?: boolean;
  handleHoverOnRow?: (index: number) => void;
  highlightedSource?: 'hover' | 'keyboard';
}> = ({
  spotsData,
  isLoading,
  highlightedRowIndex,
  className,
  scrollable = true,
  handleHoverOnRow,
  highlightedSource,
}) => {
  const router = useRouter();
  const { addHistory } = useSearchHistory();
  const t = useTranslations();
  const columns = useMemo(() => {
    const columns = [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">{t('Pairs')}</span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            <SpotTokenCard
              className="py-0"
              imageUrl={row.imageUrl}
              name={row.name}
              symbol={row.symbol}
              dex={''}
              website={row.website}
              telegram={row.telegram}
              twitter={row.twitter}
              tokenMint={row.tokenMint}
              chain={row.chain}
              showCopyIcon={false}
              showSocial={false}
              infoLayout="horizontal"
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
            <span className="whitespace-nowrap">{t('Last Price')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            <div className="flex flex-col items-end gap-1 font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.price}
                className="text-right text-sm"
                noAbbreviationBelow={1000000000000000000}
              />
              <div className="flex items-center gap-1">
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
        header: () => {
          return (
            <div className="flex items-center justify-end gap-1">
              <span className="whitespace-nowrap">{t('24h Volume')}</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            // <div className="flex justify-end font-mono text-sm">
            //   {numeral(row.volume24h).format('$0,0.[00]a').toUpperCase()}
            // </div>
            <div className="flex flex-col items-end gap-1 font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.volume24h}
                className="text-right text-sm"
              />
              <div className="flex items-center gap-1">
                <DisplayNumber
                  suffix="%"
                  amount={row.volumeChange * 100}
                  className="text-right text-xs"
                  colored
                />
              </div>
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchSpotData) => {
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
            <span className="whitespace-nowrap">{t('Market Cap')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            // <div className="flex min-w-[90px] justify-end font-mono text-sm">
            //   {numeral(row.marketCap).format('$0,0.[00]a').toUpperCase()}
            // </div>
            <div className="flex flex-col items-end gap-1 font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.marketCap}
                className="text-right text-sm"
              />
              <div className="flex items-center gap-1">
                <DisplayNumber
                  suffix="%"
                  amount={row.marketCapChange * 100}
                  className="text-right text-xs"
                  colored
                />
              </div>
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchSpotData) => {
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
            <span className="whitespace-nowrap">{t('Liquidity')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            // <div className="flex justify-end font-mono text-sm">
            //   {numeral(row.liquidity).format('$0,0.[00]a').toUpperCase()}
            // </div>
            <div className="flex flex-col items-end gap-1 font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.liquidity}
                className="text-right text-sm"
              />
              <div className="flex items-center gap-1">
                <DisplayNumber
                  suffix="%"
                  amount={row.liquidityChange * 100}
                  className="text-right text-xs"
                  colored
                />
              </div>
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SearchSpotData) => {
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
            <span className="whitespace-nowrap">{t('Address')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: SearchSpotData) => {
          return (
            <div className="flex items-center justify-end gap-2 font-mono text-[13px]">
              {row.tokenMint.slice(0, 4)}...{row.tokenMint.slice(-4)}
              <CopyIcon
                value={row.tokenMint}
                className="text-slate-400"
                toastMessage={`${row.tokenMint?.slice(0, 6)}...${row.tokenMint?.slice(-4)} copied`}
              />
            </div>
          );
        },
        mobile: {
          position: 'bottomRight',
          render: (row: SearchSpotData) => {
            return (
              <MobileListSubContentCard
                label="ADR"
                value={
                  <div className="flex items-center gap-2">
                    <span>
                      {row.tokenMint.slice(0, 4)}...{row.tokenMint.slice(-4)}
                    </span>
                    <CopyIcon
                      value={row.tokenMint}
                      className="text-slate-400"
                      toastMessage={`${row.tokenMint?.slice(0, 6)}...${row.tokenMint?.slice(-4)} copied`}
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
        data={spotsData}
        isLoading={isLoading}
        highlightedRowIndex={highlightedRowIndex}
        handleHoverOnRow={handleHoverOnRow}
        highlightedSource={highlightedSource}
        gridTemplateColumns={`30% repeat(${columns.length - 1}, 14%)`}
        onRowClick={(row) => {
          const url =
            row.chain === 'hypercore'
              ? `/hypercore/${row.pairName}`
              : `/spot/${row.tokenMint}`;
          router.push(url);

          let title = row.symbol;
          if (row.chain === 'hypercore') {
            [title] = getDisplaySymbolAndName(row.symbol, row.name);
          }
          addHistory({
            type: 'spot',
            image: row.imageUrl ?? undefined,
            title,
            url,
            chain: row.chain,
          });
        }}
      />
    </div>
  );
};

export default SpotTable;
