import { useFilterCustom } from '@/components/CustomFilters/atoms';
import DisplayNumber from '@/components/DisplayNumber';
import FlashingCell from '@/components/FlashingCell';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import SpotTokenCard from '@/components/SpotTokenCard';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn, getPath } from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { useMemo } from 'react';
import { SpotTableData, spotTimeframeAtom } from './useSpotTableData';
import { allMidsAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { SpotTimeframe } from '@/api/markets';
import { IS_SIT_ENV } from '@/constants';
import Link from 'next/link';

// const dashMd = <div className="text-sm text-slate-500">-</div>;
const dashSm = <div className="text-xs text-slate-500">-</div>;

export const getSpotTokenLink = (row: SpotTableData) => {
  switch (row.chain) {
    case 'solana': {
      return `/spot/${row.tokenMint}`;
      break;
    }
    case 'hypercore': {
      return `/hypercore/${row.pairName}`;
      break;
    }
    case 'hyperevm': {
      return `/hyperevm/${row.tokenMint}`;
      break;
    }
  }
};

const ValueAndChangeCell = ({
  selectedChain,
  noAbbreviationBelow,
  value,
  change,
  isNumber = false,
}: {
  selectedChain?: string;
  value: number;
  change: number;
  isNumber?: boolean;
  noAbbreviationBelow?: number;
}) => {
  const hideChange = selectedChain && selectedChain === 'solana';
  return (
    <div
      className={cn(
        'flex flex-col items-end justify-center font-mono text-sm',
        !hideChange && 'pt-1',
      )}
    >
      <DisplayNumber
        prefix={isNumber ? '' : '$'}
        amount={value}
        className="text-sm"
        noAbbreviationBelow={noAbbreviationBelow}
      />
      {!hideChange &&
        (isNaN(change) ? (
          dashSm
        ) : (
          <FlashingCell value={change} showSign={true} className="text-xs" />
        ))}
    </div>
  );
};

const MobileCell = ({
  value,
  label,
  isNumber,
}: {
  value: number;
  label: string;
  isNumber?: boolean;
}) => {
  return (
    <MobileListSubContentCard
      label={label}
      value={
        isNumber
          ? numeral(value).format('0,0')
          : numeral(value).format('$0,0.[0]a').toUpperCase()
      }
    />
  );
};

const createMultiSortFn = (changeKey: string) => {
  return (
    key: string,
    direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
    a: SpotTableData,
    b: SpotTableData,
  ) => {
    if (direction === 'asc') {
      return Number(getPath(a, key)) - Number(getPath(b, key));
    } else if (direction === 'desc') {
      return Number(getPath(b, key)) - Number(getPath(a, key));
    } else if (direction === 'changeRateAsc') {
      return Number(getPath(a, changeKey)) - Number(getPath(b, changeKey));
    } else if (direction === 'changeRateDesc') {
      return Number(getPath(b, changeKey)) - Number(getPath(a, changeKey));
    }
    return 0;
  };
};

export const LastPriceCell = ({
  value,
  change,
  chain,
  poolAddress,
  timeframe,
  prevDayPx,
  noAbbreviationBelow,
}: {
  chain: string;
  poolAddress: string;
  value: number;
  change: number;
  prevDayPx?: number;
  timeframe: SpotTimeframe;
  noAbbreviationBelow?: number;
}) => {
  const allMids = useAtomValue(allMidsAtom);

  if (chain === 'hypercore' && allMids?.[poolAddress] !== undefined) {
    const midPx = Number(allMids[poolAddress]);
    const basePrice = value / (change + 1);

    const changeRate =
      timeframe === SpotTimeframe.H24 &&
      prevDayPx !== undefined &&
      prevDayPx !== 0
        ? Number(midPx) / prevDayPx - 1
        : midPx / basePrice - 1;

    return (
      <ValueAndChangeCell
        value={midPx}
        change={changeRate}
        noAbbreviationBelow={noAbbreviationBelow}
      />
    );
  }

  return (
    <ValueAndChangeCell
      value={value}
      change={change}
      noAbbreviationBelow={noAbbreviationBelow}
    />
  );
};

export function useSpotTableColumns({
  showAction: _showAction = true,
  columnStates,
}: {
  showAction?: boolean;
  columnStates?: Record<string, boolean | undefined>;
} = {}) {
  const isMobile = useIsMobile();
  const filterPeriod = useAtomValue(spotTimeframeAtom);
  const [filterCustom] = useFilterCustom();
  const t = useTranslations();
  const selectedChain = filterCustom.spots.chains?.[0];
  // const { tokenTableInnerVirtualListContainerRef: containerRef } = useMisc();
  // const [, setScrollTop] = useAtom(scrollTopAtom);

  const columns = useMemo(() => {
    const allColumns = [
      {
        header: () => (
          <div className="flex w-full items-center justify-start gap-1">
            <span>{t('Market_Table_Header')}</span>
          </div>
        ),
        skeleton: <TokenSkeleton className="w-[326px]" />,
        cell: (row: SpotTableData) => {
          return (
            <Link
              href={getSpotTokenLink(row) ?? ''}
              prefetch
              className="relative -mx-4 -my-3 inline-block w-[326px] px-4 py-3"
              onClick={(e) => {
                e.stopPropagation();
                // setScrollTop(containerRef.current?.scrollTop ?? 0);
              }}
            >
              <SpotTokenCard
                imageUrl={row.imageUrl}
                name={row.name}
                symbol={row.symbol}
                dex={row.dex}
                website={row.website}
                telegram={row.telegram}
                twitter={row.twitter}
                tokenMint={row.tokenMint}
                chain={row.chain}
                infoLayout={isMobile ? 'vertical' : 'horizontal'}
                showSocial={false}
                showCopyIcon={false}
                hideSubAvatar={!IS_SIT_ENV}
              />
            </Link>
          );
        },
        mobile: {
          hidden: false,
          position: 'topLeft',
        },
      },
      {
        header: () => t('Last Price'),
        id: 'lastPrice',
        getLink: getSpotTokenLink,
        label: t('Last Price'),
        multiSort: true,
        sortKey: 'priceUsd',
        sortFn: createMultiSortFn('priceChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <LastPriceCell
              noAbbreviationBelow={1000000000000000000}
              chain={row.chain}
              prevDayPx={row.prevDayPx}
              poolAddress={row.poolAddress}
              value={row.priceUsd}
              change={row.priceChange}
              timeframe={filterPeriod}
            />
          );
        },
        mobile: {
          position: 'topRight',
          render: (row: SpotTableData) => {
            return (
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-sm">
                  <DisplayNumber
                    noAbbreviationBelow={1000000000000000000}
                    prefix="$"
                    amount={row.priceUsd}
                  />
                </span>
                <div className="-my-1 flex items-center gap-1">
                  <FlashingCell value={row.priceChange} className="text-xs" />
                </div>
              </div>
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">
              {filterPeriod} {t('Volume')}
            </span>
          </div>
        ),
        id: 'volume',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Volume'),
        sortKey: 'volumeUsd',
        sortFn: createMultiSortFn('volumeChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          const volume =
            filterPeriod === SpotTimeframe.H24 && row.dayNtlVlm !== undefined
              ? Number(row.dayNtlVlm)
              : row.volumeUsd;

          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              value={volume}
              change={row.volumeChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            const volume =
              filterPeriod === SpotTimeframe.H24 && row.dayNtlVlm !== undefined
                ? Number(row.dayNtlVlm)
                : row.volumeUsd;
            return <MobileCell value={volume} label="Vol" key={row.name} />;
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Market Cap')}</span>
          </div>
        ),
        id: 'marketCap',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Market Cap'),
        sortKey: 'marketCapUsd',
        sortFn: createMultiSortFn('marketCapChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              value={row.marketCapUsd}
              change={row.marketCapChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            return (
              <MobileCell
                value={row.marketCapUsd}
                label="MC"
                key={row.marketCapUsd}
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">
              {filterPeriod} {t('Buys')}
            </span>
          </div>
        ),
        id: 'buys',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Buys'),
        sortKey: 'buyTxns',
        sortFn: createMultiSortFn('buyTxnsChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              isNumber={true}
              value={row.buyTxns}
              change={row.buyTxnsChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            return (
              <MobileCell isNumber={true} value={row.buyTxns} label="Buys" />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">
              {filterPeriod} {t('Sells')}
            </span>
          </div>
        ),
        id: 'sells',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Sells'),
        sortKey: 'sellTxns',
        sortFn: createMultiSortFn('sellTxnsChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              isNumber={true}
              value={row.sellTxns}
              change={row.sellTxnsChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            return <MobileCell value={row.sellTxns} label="Sells" />;
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">
              {filterPeriod} {t('Txns')}
            </span>
          </div>
        ),
        id: 'txns',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Txns'),
        sortKey: 'totalTxns',
        sortFn: createMultiSortFn('txnsChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              isNumber={true}
              value={row.totalTxns}
              change={row.txnsChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            return <MobileCell value={row.totalTxns} label="Txns" />;
          },
        },
      },
    ];

    if (selectedChain !== 'solana') {
      allColumns.push({
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">
              {filterPeriod} {t('Makers')}
            </span>
          </div>
        ),
        id: 'makers',
        getLink: getSpotTokenLink,
        multiSort: selectedChain !== 'solana',
        label: t('Makers'),
        sortKey: 'makers',
        sortFn: createMultiSortFn('makersChange'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: SpotTableData) => {
          return (
            <ValueAndChangeCell
              selectedChain={selectedChain}
              isNumber={true}
              value={row.makersCount}
              change={row.makersChange}
            />
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: SpotTableData) => {
            return (
              <MobileCell
                isNumber={true}
                value={row.makersCount}
                label="Makers"
              />
            );
          },
        },
      });
    }

    // if (showAction) {
    //   allColumns.push({
    //     header: () => (
    //       <div className="flex w-full items-center justify-center gap-1">
    //         <span className="whitespace-nowrap">{t('Quick Buy')}</span>
    //       </div>
    //     ),
    //     skeleton: <ActionSkeleton />,
    //     cell: (row: SpotTableData) => {
    //       let payToken: TokenParams;
    //       let receiveToken: TokenParams;
    //       switch (row.chain) {
    //         case 'solana': {
    //           payToken = { baseToken: BaseToken.SOL };
    //           receiveToken = {
    //             tokenMint: row.tokenMint,
    //             chain: TokenChain.Solana,
    //             decimals: row.decimals || 6,
    //             imageUrl: row.imageUrl,
    //             symbol: row.symbol,
    //             marketCapUsd: row.marketCapUsd,
    //             priceUsd: row.priceUsd,
    //             balanceInNative: 0,
    //             dex: row.dex,
    //             sellInitialsInNative: '0',
    //           };
    //           break;
    //         }
    //         case 'hypercore': {
    //           payToken = { baseToken: BaseToken.HyperSpotUSDC };
    //           receiveToken = {
    //             pairName: row.pairName,
    //             chain: TokenChain.HyperCore,
    //             imageUrl: row.imageUrl,
    //           };
    //           break;
    //         }
    //         default: {
    //           throw new Error('Unsupported chain');
    //         }
    //       }
    //       return (
    //         <div className="flex justify-center gap-2 whitespace-nowrap">
    //           <OrderServiceProvider
    //             active
    //             payToken={payToken}
    //             receiveToken={receiveToken}
    //             tradeAction={{
    //               side: TradeSide.Long,
    //               intent: TradeIntent.Open,
    //             }}
    //           >
    //             <QuickTradeButton />
    //           </OrderServiceProvider>
    //         </div>
    //       );
    //     },
    //     mobile: {
    //       hidden: false,
    //       position: 'bottomRight',
    //     },
    //   });
    // }

    if (!columnStates || Object.keys(columnStates).length === 0) {
      return allColumns;
    }

    const filteredColumns = [
      allColumns[0],
      ...allColumns.slice(1).filter((col) => {
        if (!col.id) {
          return true;
        }
        return columnStates[col.id];
      }),
    ];

    return filteredColumns;
  }, [columnStates, filterPeriod, isMobile, selectedChain, t]);

  return useMemo(() => {
    return {
      columns,
    };
  }, [columns]);
}
