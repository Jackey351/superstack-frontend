import { OpenOrder, Position } from '@/api/tradeTable';
import { createContext, FC, useMemo } from 'react';
import { usePositions } from './usePositions';
import { useOpenOrders } from './useOpenOrders';
import { useMonitorPositionsAndOpenOrders } from './useMonitorPositionsAndOpenOrders';
import { HyperSpotBalance } from './usePositions';
import {
  FrontendOpenOrdersResponse,
  WebData2Response,
} from '@nktkas/hyperliquid';
import { LighterOrder, LighterPosition } from '@/services/lighter/types';

export const PositionsContext = createContext<{
  perpsPositionsData: WebData2Response['clearinghouseState']['assetPositions'];
  lighterPerpsPositionsData: LighterPosition[];
  hypercorePositionsData: HyperSpotBalance[];
  solanaPositionsData: Position[];
  hyperevmPositionsData: Position[];
  solanaPositionsLoading: boolean;
  hyperevmPositionsLoading: boolean;
  solanaPositionsError: Error | null;
  hyperevmPositionsError: Error | null;
  perpsOpenOrdersData: FrontendOpenOrdersResponse;
  hypercoreOpenOrdersData: FrontendOpenOrdersResponse;
  lighterPerpsOpenOrdersData: LighterOrder[];
  spotOpenOrdersData: OpenOrder[];
  spotOpenOrdersLoading: boolean;
  spotOpenOrdersError: Error | null;
}>({
  perpsPositionsData: [],
  lighterPerpsPositionsData: [],
  hypercorePositionsData: [],
  solanaPositionsData: [],
  hyperevmPositionsData: [],
  solanaPositionsLoading: false,
  hyperevmPositionsLoading: false,
  solanaPositionsError: null,
  hyperevmPositionsError: null,
  perpsOpenOrdersData: [],
  hypercoreOpenOrdersData: [],
  lighterPerpsOpenOrdersData: [],
  spotOpenOrdersData: [],
  spotOpenOrdersLoading: false,
  spotOpenOrdersError: null,
});

export const PositionsProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const positionsData = usePositions();
  const openOrdersData = useOpenOrders();

  useMonitorPositionsAndOpenOrders({
    perpsPositionsData: positionsData.perpsPositionsData,
    hypercorePositionsData: positionsData.hypercorePositionsData,
  });

  const values = useMemo(() => {
    return {
      ...positionsData,
      ...openOrdersData,
    };
  }, [positionsData, openOrdersData]);

  return (
    <PositionsContext.Provider value={values}>
      {children}
    </PositionsContext.Provider>
  );
};
