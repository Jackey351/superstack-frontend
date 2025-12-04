import { useMemo } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { usePositions } from '@/hooks/use-positions';
import BigNumber from 'bignumber.js';

/**
 * Calculates the maximum allowed order size in USD when reduce-only is enabled.
 * Returns the opposite position size if order side is opposite to position side.
 * Returns null if no opposite position exists or reduce-only is not applicable.
 * 
 * Only recalculates when:
 * - reduceOnly changes
 * - tradingToken.symbol changes (different market)
 * - isLongOrder changes (different side)
 * - The specific position's value changes (tracked via positionValue)
 */
export function useReduceOnlyCap(reduceOnly: boolean): {
  capInUSD: BigNumber | null;
  hasOppositePosition: boolean;
} {
  const { tradingToken, isLongOrder } = useOrderService();
  const { perpsPositionsData } = usePositions();

  // Find the position for this token once
  const position = useMemo(() => {
    if (!reduceOnly) return null;
    return perpsPositionsData.find(
      (i) => i.position.coin === tradingToken.symbol,
    );
  }, [reduceOnly, tradingToken.symbol, perpsPositionsData]);

  // Extract position value to use as dependency (only recalculates when this changes)
  const positionValue = position?.position.positionValue;
  const positionSize = position?.position.szi;

  return useMemo(() => {
    if (!reduceOnly) {
      return { capInUSD: null, hasOppositePosition: false };
    }

    if (!position) {
      return { capInUSD: null, hasOppositePosition: false };
    }

    const positionSizeNum = Number(positionSize);
    const isPositionLong = positionSizeNum > 0;
    const isOrderLong = isLongOrder;

    // Check if order side is opposite to position side
    const isOppositeSide =
      (isPositionLong && !isOrderLong) || (!isPositionLong && isOrderLong);

    if (!isOppositeSide) {
      return { capInUSD: null, hasOppositePosition: false };
    }

    const positionValueNum = Number(positionValue);
    const capInUSD = BigNumber(Math.abs(positionValueNum));

    return {
      capInUSD: capInUSD.isGreaterThan(0) ? capInUSD : null,
      hasOppositePosition: true,
    };
  }, [reduceOnly, isLongOrder, position, positionValue, positionSize]);
}

