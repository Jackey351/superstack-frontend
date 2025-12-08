import numbro from 'numbro';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameCell } from '../../cells/TokenName';
import { TradeSideCell } from '../../cells/TradeSide';
import { useTradeHistoryDataSource } from '../../datasource/spot/useTradeHistoryDataSource';

export function useSpotTradeHistoryTableData({
  isCurrentWallet,
  enabled,
}: {
  isCurrentWallet: boolean;
  enabled: boolean;
}) {
  const { tradeHistoryData, tradeHistoryLoading, tradeHistoryError } =
    useTradeHistoryDataSource({ enabled });
  // console.log('tradeHistoryData', tradeHistoryData);

  const data = useMemo(
    () =>
      tradeHistoryData.map((row) => ({
        unixTimestamp: row.timestamp,
        symbol: row.symbol,
        isBuy: row.isBuy,
        useLongShort: false,
        time: <DateTimeCell unixTimestamp={row.timestamp} />,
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
        price: (
          <BasicNumberCell
            align="left"
            amount={row.priceInUsd}
            noAbbreviationBelow={1000000000000000000}
            prefix="$"
          />
        ),
        size: (
          <BasicTextCell
            text={`${numbro(row.amountInNative).format({
              thousandSeparated: true,
            })}`}
            align="left"
          />
        ),
        value: (
          <BasicTextCell
            text={`${numbro(row.amountInUsd).format({
              thousandSeparated: true,
              mantissa: 2,
            })} USDC`}
            align="left"
          />
        ),
        fee: (
          <BasicTextCell text="N/A" align="left" className="text-slate-500" />
        ),
        closePnl: (
          <BasicNumberCell
            prefix="$"
            amount={row.pnlInUsd}
            showSign={true}
            showLTSign={true}
            colored
            align="left"
          />
        ),
        pnlInUsd: row.pnlInUsd,
      })),
    [tradeHistoryData],
  );

  return useMemo(
    () => ({
      data: isCurrentWallet ? data : [],
      loading: isCurrentWallet ? tradeHistoryLoading : false,
      error: isCurrentWallet ? tradeHistoryError : null,
    }),
    [isCurrentWallet, data, tradeHistoryLoading, tradeHistoryError],
  );
}
