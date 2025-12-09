import numbro from 'numbro';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameCell } from '../../cells/TokenName';
import { TradeSideCell } from '../../cells/TradeSide';
import { useOrderHistoryDataSource } from '../../datasource/spot/useOrderHistoryDataSource';
import { OrderHistoryItem } from '../spot/useOrderHistoryTableColumns';
import { cn } from '@/lib/utils';

export function useSpotOrderHistoryTableData({
  isCurrentWallet,
  enabled,
}: {
  isCurrentWallet: boolean;
  enabled: boolean;
}) {
  const { orderHistoryData, orderHistoryLoading, orderHistoryError } =
    useOrderHistoryDataSource({ enabled });

  const data = useMemo(
    () =>
      orderHistoryData.map((row) => ({
        unixTimestamp: row.timestamp,
        symbol: row.symbol,
        filledInPercentage: row.filledInPercentage,
        isBuy: row.isBuy,
        useLongShort: false,
        time: <DateTimeCell unixTimestamp={row.timestamp} />,
        type: (
          <BasicTextCell
            align="left"
            className="font-sans text-sm!"
            text={row.orderType}
          />
        ),
        coin: (
          <TokenNameCell
            imageUrl={row.imageUrl}
            symbol={row.symbol}
            chain={row.chain}
            onClick={row.onClick}
            tokenMint={row.tokenMint}
          />
        ),
        direction: <TradeSideCell isBuy={row.isBuy} />,
        size: ((row: OrderHistoryItem) => {
          const size = numbro(row.amountInNative).format({
            thousandSeparated: true,
          });
          return <BasicTextCell text={`${size}`} align="left" />;
        })(row),
        price: ((row: OrderHistoryItem) => {
          if (row.isMarketOrder) {
            return (
              <BasicTextCell
                text={`Market`}
                align="left"
                className="font-sans text-sm!"
              />
            );
          }
          return (
            <BasicNumberCell
              align="left"
              amount={row.priceInUsd}
              prefix="$"
              noAbbreviationBelow={1000000000000000000}
            />
          );
        })(row),
        filledSize: ((row: OrderHistoryItem) => {
          const size = numbro(row.filledSize).format({
            thousandSeparated: true,
          });
          return (
            <BasicTextCell
              className={cn({
                'text-slate-500': row.filledSize === 0,
              })}
              text={`${size}`}
              align="left"
            />
          );
        })(row),
        status: ((row: OrderHistoryItem) => (
          <BasicTextCell
            text={row.status}
            align="left"
            className="font-sans text-sm! capitalize"
          />
        ))(row),
        reduceOnly: <div className="text-slate-500">-</div>,
        triggerCondition: <div className="text-slate-500">-</div>,
        tpSl: <div className="text-slate-500">-</div>,
      })),
    [orderHistoryData],
  );

  return useMemo(
    () => ({
      data: isCurrentWallet ? data : [],
      loading: isCurrentWallet ? orderHistoryLoading : false,
      error: isCurrentWallet ? orderHistoryError : null,
    }),
    [isCurrentWallet, data, orderHistoryLoading, orderHistoryError],
  );
}
