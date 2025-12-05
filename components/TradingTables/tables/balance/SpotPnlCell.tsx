import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { calculatePnlPercentage } from '@/lib/utils';
import { useCallback } from 'react';
import { PnLCell } from '../../cells/PnL';
import { PositionItem } from '../../datasource/spot/usePositionDataSource';

export const SpotPnlCell = ({ row }: { row: PositionItem }) => {
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  const findSpotTokenDecimals = useCallback(
    (item: PositionItem) => {
      if (!item.address) return 6;
      return (
        hyperCoreMarketData.tokens.find(
          (token) => token.tokenId === item.address,
        )?.szDecimals ?? 6
      );
    },
    [hyperCoreMarketData],
  );

  if (row.isUsdcSpot) return '-';

  return (
    <PnLCell
      data={{
        type: 'spot',
        symbol: row.symbol,
        entryPriceInUSD: Number(row.entryPriceInUSD),
        markPriceInUSD: Number(row.currentPriceInUSD),
        sizeDecimals: findSpotTokenDecimals(row),
        pnlInUSD: Number(row.pnlInUsd),
        pnlPercentage:
          calculatePnlPercentage(
            Number(row.pnlInUsd),
            Number(row.amountInUsd),
          ) * 100,
        tokenMint: row.tokenMint ?? '',
        imageUrl: row.imageUrl,
        chain: row.chain,
      }}
      align="left"
    />
  );
};
