import { useMemo } from 'react';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameWithLeverageCell } from '../../cells/TokenName';
import { TPSLCell } from '../../cells/TPSL';
import { TradeSideCell } from '../../cells/TradeSide';
import { useOrderHistoryDataSource } from '../../datasource/perps/useOrderHistoryDataSource';
import { cn } from '@/lib/utils';

export function usePerpsOrderHistoryTableData({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const { orderHistoryData, isLoading, error } = useOrderHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const data = useMemo(
    () =>
      orderHistoryData.map((row) => {
        return {
          unixTimestamp: row.unixTimestamp,
          symbol: row.symbol,
          filledInPercentage: row.filledInPercentage,
          time: <DateTimeCell unixTimestamp={row.unixTimestamp} />,
          isBuy: row.isLong,
          useLongShort: true,
          type: (
            <BasicTextCell
              align="left"
              className="font-sans text-sm!"
              text={row.orderType}
            />
          ),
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
          direction: <TradeSideCell isBuy={row.isLong} useLongShort />,
          size: <BasicTextCell text={row.amountInNative} align="left" />,
          filledSize: (
            <BasicTextCell
              className={cn({
                'text-slate-500': row.filledSize === '0',
              })}
              text={row.filledSize}
              align="left"
            />
          ),
          price: (
            <BasicTextCell
              text={row.limitPriceInUSD}
              align="left"
              className={
                row.limitPriceInUSD === 'Market'
                  ? 'font-sans text-sm!'
                  : undefined
              }
            />
          ),
          reduceOnly: (
            <BasicTextCell
              text={row.reduceOnly ? 'Yes' : 'No'}
              className="font-sans text-sm!"
              align="left"
            />
          ),
          triggerCondition: (
            <BasicTextCell
              text={row.triggerCondition}
              className={`font-sans text-sm! ${row.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
              align="left"
            />
          ),
          tpSl: (
            <TPSLCell
              symbol={row.symbol}
              tpUsd={row.tpPriceInUSD}
              slUsd={row.slPriceInUSD}
              editable={false}
              align="left"
            />
          ),
          status: (
            <BasicTextCell
              text={row.status}
              className="font-sans text-sm! capitalize"
              align="left"
            />
          ),
        };
      }),
    [orderHistoryData],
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
