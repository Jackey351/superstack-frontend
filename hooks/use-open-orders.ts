import { PositionsContext } from '@/context/positions';
import { useCallback, useContext, useMemo } from 'react';

export function useOpenOrders() {
  const {
    perpsPositionsData,
    perpsOpenOrdersData,
    lighterPerpsOpenOrdersData,
    hypercoreOpenOrdersData,
    spotOpenOrdersData,
    spotOpenOrdersLoading,
    spotOpenOrdersError,
  } = useContext(PositionsContext);

  const getPerpsTPSLOrders = useCallback(
    (tokenId: string) => {
      const position = perpsPositionsData.find(
        (i) => i.position.coin === tokenId,
      );
      if (!position) {
        return {
          tpOrder: null,
          slOrder: null,
        };
      }
      const tpOrder = perpsOpenOrdersData.find(
        (i) =>
          i.coin === position.position.coin &&
          i.orderType.includes('Take Profit'),
      );
      const slOrder = perpsOpenOrdersData.find(
        (i) =>
          i.coin === position.position.coin && i.orderType.includes('Stop'),
      );
      return {
        tpOrder,
        slOrder,
      };
    },
    [perpsOpenOrdersData, perpsPositionsData],
  );

  const values = useMemo(() => {
    return {
      perpsOpenOrdersData,
      hypercoreOpenOrdersData,
      lighterPerpsOpenOrdersData,
      spotOpenOrdersData,
      spotOpenOrdersLoading,
      spotOpenOrdersError,
      getPerpsTPSLOrders,
    };
  }, [
    perpsOpenOrdersData,
    hypercoreOpenOrdersData,
    lighterPerpsOpenOrdersData,
    spotOpenOrdersData,
    spotOpenOrdersLoading,
    spotOpenOrdersError,
    getPerpsTPSLOrders,
  ]);
  return values;
}
