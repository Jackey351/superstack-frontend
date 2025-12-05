import {
  OrderType,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import ClosePositionButton from '../../cells/ClosePositionButton';

import { PositionItem } from '../../datasource/spot/usePositionDataSource';

export const SpotActionCell = ({
  row,
  closeLoading,
}: {
  row: PositionItem;
  closeLoading?: string[];
}) => {
  if (row.isUsdcSpot) return null;

  return (
    <div className="flex flex-wrap items-center justify-start gap-2 lg:px-3">
      {closeLoading?.some((r) => isEqual(r, row.symbol)) ? (
        <Loader2 className="size-4 animate-spin text-red-500" />
      ) : (
        <>
          <ClosePositionButton
            orderType={OrderType.MARKET}
            tradeAction={{
              side: TradeSide.Short,
              intent: TradeIntent.Close,
            }}
            payToken={row.payTokenForClose}
            receiveToken={row.receiveTokenForClose}
            entryPriceInUSD={String(row.entryPriceInUSD)}
          />
          <ClosePositionButton
            orderType={OrderType.LIMIT}
            tradeAction={{
              side: TradeSide.Short,
              intent: TradeIntent.Close,
            }}
            payToken={row.payTokenForClose}
            receiveToken={row.receiveTokenForClose}
            entryPriceInUSD={String(row.entryPriceInUSD)}
          />
        </>
      )}
    </div>
  );
};
