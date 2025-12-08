import numbro from 'numbro';
import { useMemo } from 'react';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { PnLCell } from '../../cells/PnL';
import { TokenNameWithLeverageCell } from '../../cells/TokenName';
import { useTradeHistoryDataSource } from '../../datasource/perps/useTradeHistoryDataSource';

const getSideColor = (dir: string) => {
  if (dir.includes('Open Long') || dir.includes('Close Short')) {
    return 'text-green-400';
  }
  return 'text-red-400';
};

export function usePerpsTradeHistoryTableData({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const { tradeHistoryData, isLoading, error } = useTradeHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const data = useMemo(
    () =>
      tradeHistoryData.map((row) => ({
        unixTimestamp: row.unixTimestamp,
        symbol: row.symbol,
        isBuy: row.isLong,
        useLongShort: true,
        time: <DateTimeCell unixTimestamp={row.unixTimestamp} />,
        coin: (
          <TokenNameWithLeverageCell
            symbol={row.symbol}
            displayName={row.displayName}
            isBuy={row.isLong}
            usePerpsIcon
            onClick={row.onClick}
            chain={row.chain}
          />
        ),
        direction: (
          <span
            className={`inline-flex rounded-sm font-sans text-sm ${getSideColor(row.side)}`}
          >
            {row.side}
          </span>
        ),
        price: (
          <BasicTextCell
            text={`$${numbro(row.priceInUsd).format({
              thousandSeparated: true,
            })}`}
            align="left"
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
        fee:
          row.feeInNative === null || row.feeTokenSymbol === null ? (
            <BasicTextCell text="N/A" align="left" className="text-slate-500" />
          ) : (
            <BasicTextCell
              text={`${numbro(row.feeInNative).format({
                thousandSeparated: true,
                mantissa: 6,
                optionalMantissa: true,
                trimMantissa: true,
              })} ${row.feeTokenSymbol}`}
              align="left"
            />
          ),
        closePnl: (
          <PnLCell
            shareable={true}
            data={{
              type: 'perp',
              symbol: row.symbol,
              entrySide: row.isLong ? 'long' : 'short',
              entryPriceInUSD: Number(row.entryPriceInUSD),
              markPriceInUSD: Number(row.markPriceInUSD),
              sizeDecimals: row.sizeDecimals,
              pnlInUSD: Number(row.pnlInUsd),
              pnlPercentage: row.pnlPercentage,
            }}
            align="left"
          />
        ),
        pnlInUsd: row.pnlInUsd,
      })),
    [tradeHistoryData],
  );

  return useMemo(
    () => ({
      data,
      loading: isLoading,
      error,
    }),
    [data, isLoading, error],
  );
}
