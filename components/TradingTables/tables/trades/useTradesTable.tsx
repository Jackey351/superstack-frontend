import { usePerpsTradesTable } from '../perps/useTradesTable';
import { useSpotTradesTable } from './useSpotTradesTable';

export const useTradesTable = ({
  isPerps = true,
  enabled = true,
}: {
  isPerps: boolean;
  enabled?: boolean;
}) => {
  const {
    tradesColumns: perpsTradesColumns,
    tradesData: perpsTradesData,
    tradesLoading: perpsTradesLoading,
    tradesError: perpsTradesError,
    isTradesPaused: perpsTradesPaused,
    handleTradesMouseLeave: perpsTradesMouseLeave,
    handleTradesMouseEnter: perpsTradesMouseEnter,
  } = usePerpsTradesTable({ enabled: isPerps && enabled });

  const {
    tradesColumns: spotTradesColumns,
    tradesData: spotTradesData,
    tradesLoading: spotTradesLoading,
    tradesError: spotTradesError,
    isTradesPaused: spotTradesPaused,
    handleTradesMouseLeave: spotTradesMouseLeave,
    handleTradesMouseEnter: spotTradesMouseEnter,
  } = useSpotTradesTable({ enabled: !isPerps && enabled });

  return {
    tradesColumns: isPerps ? perpsTradesColumns : spotTradesColumns,
    tradesData: isPerps ? perpsTradesData : spotTradesData,
    tradesLoading: isPerps ? perpsTradesLoading : spotTradesLoading,
    tradesError: isPerps ? perpsTradesError : spotTradesError,
    isTradesPaused: isPerps ? perpsTradesPaused : spotTradesPaused,
    handleTradesMouseLeave: isPerps
      ? perpsTradesMouseLeave
      : spotTradesMouseLeave,
    handleTradesMouseEnter: isPerps
      ? perpsTradesMouseEnter
      : spotTradesMouseEnter,
  };
};
