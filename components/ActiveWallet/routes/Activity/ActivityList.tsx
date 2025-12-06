/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ActivityItem, fetchActivity } from '@/api/activity';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useActiveWallet } from '@/context/wallet';
import Skeleton from './Skeleton';
import ActivityCard from './ActivityCard';
import { isValidEvmTxHash, isValidSolanaTxSig } from '@/lib/utils';
import numeral from 'numeral';

const formatDate = (ts: number) => {
  const date = new Date(ts * 1000);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

const groupByDate = (rows: ActivityItem[]) => {
  const result: Array<
    | { type: 'date'; date: string }
    | { type: 'activity'; activity: ActivityItem }
  > = [];
  let lastDate = '';
  for (const item of rows) {
    const dateStr = formatDate(item.timestamp);
    if (dateStr !== lastDate) {
      result.push({ type: 'date', date: dateStr });
      lastDate = dateStr;
    }
    result.push({ type: 'activity', activity: item });
  }
  return result;
};

let interval: NodeJS.Timeout | undefined = undefined;

const ActivityList = () => {
  const { wallet } = useActiveWallet();
  const solanaAddress = wallet?.solanaAddress ?? '';
  const address =
    // '0x9e02aca9865e1859bb7865f6f64801e804a173df' ??
    wallet?.ethereumAddress ?? '';

  // const queryClient = useQueryClient();
  const queryKey = [
    'activity',
    {
      wallet_address:
        // 'CRofTuikUG3H67eufZFjCNMEUEzJMy9evwoqhMfhL2d,0x1ce77a095e120562a35c166fb92a3f1bc920c98e' ??
        // 'CcQu3qgLKLTwtCFh998jVsnsa3LWRY6cEDiLqP1X1hBL,0x5ec9b267f8a1379fe13ceb51a0a7dfee506d27cf' ??
        // '0x1ce77a095e120562a35c166fb92a3f1bc920c98e,CRofTuikUG3H67eufZFjCNMEUEzJMy9evwoqhMfhL2d' ??
        // '8VmLTRYwxvzbB5L8WY21CArCf2c4AfEv8skL6SzVDQFr,0x803c795764e4108db14184f11bba2ea49e9edfce' ??
        // '6qrp8Pv3YM9uuP4Bi17rjEsS9E8crLpfMwVLGvNRQPPr,0x803c795764e4108db14184f11bba2ea49e9edfce' ??
        // '0x6fdad3b04042d3ff8a60ed41596cd5d546b490f1,BjAc1zj6f8yQjtCEnyoq3RRAuAj61bRmCGH1QTf2H6Kb' ??
        // '0x1ce77a095e120562a35c166fb92a3f1bc920c98e,CRofTuikUG3H67eufZFjCNMEUEzJMy9evwoqhMfhL2d' ??
        // 'BfDeKimB6fMzFmD9jP5UtAyDCDtneWYeDu3U9s7HdwdC' ??
        !wallet?.isHyperliquidMainEthereumAddress
          ? address
          : `${solanaAddress},${address}`,
    },
  ] as ['activity', { wallet_address: string }];

  const { status, data, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey,
      queryFn: (ctx) =>
        fetchActivity({
          wallet_address: ctx.queryKey[1].wallet_address,
          cursor: ctx.pageParam,
        }),
      getNextPageParam: (lastPage: unknown, _allPages) =>
        // return allPages.flatMap((d) => d.data).length < lastPage.total
        //   ? lastPage.offset + 1
        //   : undefined;
        (lastPage as { next_cursor?: string | null }).next_cursor,
      initialPageParam: undefined as string | undefined,
      enabled: !!(wallet?.solanaAddress && wallet?.ethereumMainAddress),
    });

  // const updateLatestData = async () => {
  //   const latestPage = await fetchActivity({
  //     wallet_address: address,
  //     cursor: undefined,
  //   });
  //   const currentData =
  //     queryClient.getQueryData<InfiniteData<{ data: ActivityItem[] }>>(
  //       queryKey,
  //     );
  //   const allTxSignatures = (currentData?.pages ?? [])
  //     .flatMap((d) => d.data)
  //     .map((item) => item.tx_signature);

  //   const newItems = latestPage.data.filter(
  //     (item) => !allTxSignatures.includes(item.tx_signature),
  //   );

  //   if (newItems.length > 0) {
  //     queryClient.setQueryData(
  //       queryKey,
  //       (old?: { pages: { data: ActivityItem[] }[]; pageParams: number[] }) => {
  //         if (!old) {
  //           return {
  //             pages: [{ ...latestPage, data: newItems }],
  //             pageParams: [undefined],
  //           };
  //         }
  //         const firstPage = old.pages[0];
  //         return {
  //           ...old,
  //           pages: [
  //             { ...firstPage, data: [...newItems, ...firstPage.data] },
  //             ...old.pages.slice(1),
  //           ],
  //           pageParams: old.pageParams,
  //         };
  //       },
  //     );
  //     if (interval) {
  //       clearInterval(interval);
  //       interval = undefined;
  //     }
  //   }
  // };

  // useSubscribeUserData(() => {
  //   if (!interval) {
  //     interval = setInterval(() => {
  //       updateLatestData();
  //     }, 1000);
  //   }
  // });

  useEffect(() => {
    return () => {
      if (interval) {
        clearInterval(interval);
        interval = undefined;
      }
    };
  }, []);

  const groupedRows = React.useMemo(() => {
    const lastAnyByToken = new Map<string | undefined, ActivityItem>();
    const lastMarginByToken = new Map<string | undefined, ActivityItem>();
    const allRows = data
      ? data.pages
          .flatMap((d) => (d as { data: ActivityItem[] }).data)
          // .filter((item) => {
          //   return [
          //     'vault_create',
          //     'vault_deposit',
          //     'vault_withdraw',
          //     'sub_account_transfer',
          //     'stake',
          //     'unstake',
          //   ].includes(item.activity_type);
          // })
          .filter((item) => {
            if (
              ['vault_withdraw', 'vault_deposit', 'vault_create'].includes(
                item.activity_type,
              )
            ) {
              return (
                !!wallet?.isHyperliquidMainEthereumAddress ||
                !!wallet?.isHyperliquidVaultEthereumAddress
              );
            }
            if (['stake', 'unstake'].includes(item.activity_type)) {
              return !!wallet?.isHyperliquidMainEthereumAddress;
            }
            if (['sub_account_transfer'].includes(item.activity_type)) {
              return (
                !!wallet?.isHyperliquidMainEthereumAddress ||
                !!wallet?.isHyperliquidSubAccountEthereumAddress
              );
            }
            if (
              ['borrow', 'repay', 'add_margin', 'liquidation'].includes(
                item.activity_type,
              )
            ) {
              return !!wallet?.isHyperliquidMainEthereumAddress;
            }
            return (
              item.activity_type !== 'transfer' &&
              (item.category !== 'perp_trade' ||
                item?.metadata?.direction?.includes('Open') ||
                item?.metadata?.dir?.includes('Open') ||
                item?.metadata?.position_action?.includes('Open') ||
                item?.metadata?.direction?.includes('Close') ||
                item?.metadata?.dir?.includes('Close') ||
                item?.metadata?.position_action?.includes('Close')) &&
              (isValidEvmTxHash(item.tx_signature) ||
                isValidSolanaTxSig(item.tx_signature) ||
                (item.activity_type !== 'margin_change' && item.leverage) ||
                (item.activity_type === 'margin_change' &&
                  item.category !== 'margin_adjustment'))
            );
          })
          .sort((a, b) => a.timestamp - b.timestamp)
          .map((item) => ({
            ...item,
            activity_type:
              item.activity_type === 'transfer' && item.from_address === address
                ? 'send'
                : item.activity_type === 'transfer' &&
                    item.to_address === address
                  ? 'receive'
                  : item.activity_type,
            // timestamp:
            //   String(item.timestamp).length === 13
            //     ? Number(String(item.timestamp).slice(0, 10))
            //     : item.timestamp,
          }))
          .map((item) => {
            if (item.category === 'margin_mode_change') {
              return item;
            }

            let change: number | undefined;
            let direction: string | undefined;
            let isPositive: boolean | undefined;

            if (item.activity_type === 'margin_change') {
              const lastAny = lastAnyByToken.get(item.token);
              if (
                lastAny &&
                (lastAny.category === 'open_position' ||
                  (lastAny.category === 'perp_trade' &&
                    (lastAny?.metadata?.direction?.includes('Open') ||
                      lastAny?.metadata?.dir?.includes('Open') ||
                      lastAny?.metadata?.position_action?.includes('Open')))) &&
                item.usd_value &&
                lastAny.usd_value
              ) {
                const leverage = lastAny.leverage
                  ? Number(lastAny.leverage?.replace('x', ''))
                  : 1;
                change = Math.abs(
                  numeral(item.usd_value)
                    .subtract(
                      numeral(lastAny.usd_value).divide(leverage).value() ?? 0,
                    )
                    .value() ?? 0,
                );
                direction = lastAny.direction;
                isPositive =
                  item.category === 'margin_increase'
                    ? false
                    : item.category === 'margin_decrease'
                      ? true
                      : item.category === 'leverage_adjustment'
                        ? Number(
                            item.leverage?.replace('x', '') ??
                              item.side?.replace('x', '') ??
                              0,
                          ) >
                          Number(
                            lastAny.leverage?.replace('x', '') ??
                              lastAny.side?.split(' ')[0]?.replace('x', '') ??
                              0,
                          )
                          ? true
                          : false
                        : undefined;
              } else if (item.usd_value) {
                const lastMargin = lastMarginByToken.get(item.token);
                if (lastMargin && lastMargin.usd_value) {
                  change = Math.abs(
                    numeral(item.usd_value ?? 0)
                      .subtract(lastMargin.usd_value)
                      .value() ?? 0,
                  );
                  direction = lastMargin.direction;
                  isPositive =
                    item.category === 'margin_increase'
                      ? false
                      : item.category === 'margin_decrease'
                        ? true
                        : item.category === 'leverage_adjustment'
                          ? Number(
                              item.leverage?.replace('x', '') ??
                                item.side?.replace('x', '') ??
                                0,
                            ) >
                            Number(
                              lastMargin.leverage?.replace('x', '') ??
                                lastMargin.side
                                  ?.split(' ')[0]
                                  ?.replace('x', '') ??
                                0,
                            )
                            ? true
                            : false
                          : undefined;
                } else {
                  change = undefined;
                }
              }
            } else if (
              item.category === 'open_position' ||
              (item.category === 'perp_trade' &&
                (item?.metadata?.direction?.includes('Open') ||
                  item?.metadata?.dir?.includes('Open') ||
                  item?.metadata?.position_action?.includes('Open')))
            ) {
              direction =
                item.side?.split(' ')[1] ??
                item.metadata?.direction?.split(' ')[1] ??
                item.metadata?.dir?.split(' ')[1];
            }

            if (
              item.activity_type === 'perp_trade' ||
              item.activity_type === 'margin_change'
            ) {
              const lastRow = { ...item, change, direction, isPositive };
              lastAnyByToken.set(item.token, lastRow);
              if (item.activity_type === 'margin_change') {
                lastMarginByToken.set(item.token, lastRow);
              }
              return lastRow;
            }
            return item;
          })
          .sort((a, b) => b.timestamp - a.timestamp)
      : // Mock multiple addresses
        // .map((item) => ({
        //   ...item,
        //   metadata: {
        //     ...item.metadata,
        //     ...(item.metadata?.from_address && {
        //       from_address: `${item.metadata?.from_address},${item.metadata?.from_address},${item.metadata?.from_address}`,
        //     }),
        //     ...(item.metadata?.to_address && {
        //       to_address: `${item.metadata?.to_address},${item.metadata?.to_address},${item.metadata?.to_address}`,
        //     }),
        //   },
        // }))
        [];
    return groupByDate(allRows);
  }, [address, data]);

  const parentRef = React.useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? groupedRows.length + 1 : groupedRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => (groupedRows[index]?.type === 'date' ? 36 : 64),
    overscan: 5,
  });

  React.useEffect(() => {
    const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse();
    if (!lastItem) {
      return;
    }

    if (
      lastItem.index >= groupedRows.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    groupedRows.length,
    isFetchingNextPage,
    rowVirtualizer.getVirtualItems(),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-2">
      {status === 'pending' || groupedRows.length === 0 ? (
        <Skeleton
          isEmpty={groupedRows.length === 0}
          loading={status === 'pending'}
        />
      ) : (
        <div
          ref={parentRef}
          className="List"
          style={{
            height: `${window.innerHeight - 120}px`,
            width: `100%`,
            overflow: 'auto',
          }}
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const isLoaderRow = virtualRow.index > groupedRows.length - 1;
              const row = groupedRows[virtualRow.index];

              return (
                <div
                  key={virtualRow.index}
                  className={`${
                    virtualRow.index % 2 ? 'ListItemOdd' : 'ListItemEven'
                  } flex items-center px-3 ${row?.type === 'activity' ? 'hover:bg-white-200' : ''}`}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {row?.type === 'date' && (
                    <div className="py-2 text-sm text-slate-500">
                      {row.date}
                    </div>
                  )}
                  {row?.type === 'activity' && (
                    <ActivityCard activity={row.activity} />
                  )}
                  {isLoaderRow && (
                    <div className="mx-auto text-slate-500">
                      {hasNextPage ? 'Loading more...' : 'Nothing more to load'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityList;
