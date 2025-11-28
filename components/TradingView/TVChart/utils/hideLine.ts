import { IChartingLibraryWidget } from '@/public/charting_library/charting_library';
import { LineIdMap } from '../setups/subscribeToLineChange';
import { TVHideLineEvent } from './events';

export function hideLine(
  widget: IChartingLibraryWidget | null,
  lineIdMap: LineIdMap,
  event: CustomEvent<TVHideLineEvent>,
) {
  const { kind, orderId } = event.detail;

  const results = lineIdMap.entries().filter(([_, value]) => {
    if (value.kind !== kind) {
      return false;
    }
    if (orderId === undefined) {
      return true;
    }
    return value.orderId === orderId;
  });

  results.forEach(([lineId]) => {
    if (lineId) {
      widget?.chart().removeEntity(lineId);
      lineIdMap.delete(lineId);
    }
  });
}
