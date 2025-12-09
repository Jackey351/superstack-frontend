import { useTradesDataSource } from '../../datasource/spot/useTradesDataSource';
import { useTradesTableColumns } from '../spot/useTradesTableColumns';

export const useSpotTradesTable = ({
  enabled = true,
}: {
  enabled: boolean;
}) => {
  const {
    tradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseLeave,
    handleTradesMouseEnter,
  } = useTradesDataSource({ enabled });
  const tradesColumns = useTradesTableColumns({
    showTrader: false,
    showTaker: true,
    showMaker: true,
  });

  return {
    tradesColumns: tradesColumns,
    tradesData: tradesData,
    tradesLoading: tradesLoading,
    tradesError: tradesError,
    isTradesPaused: isTradesPaused,
    handleTradesMouseLeave: handleTradesMouseLeave,
    handleTradesMouseEnter: handleTradesMouseEnter,
  };
};
