import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import {
  EntityId,
  IChartingLibraryWidget,
  ILineDataSourceApi,
} from '@/public/charting_library/charting_library';
import { TVLineKind, TVLineMovedEvent } from './events';
import { ITradingViewChartSettings } from '../types';

export function dispatchLineMoveEvent({
  widget,
  settings,
  datafeed,
  lineId,
  kind,
}: {
  widget: IChartingLibraryWidget;
  settings: ITradingViewChartSettings;
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed;
  lineId: EntityId;
  kind: TVLineKind;
}) {
  let shape: ILineDataSourceApi | null | undefined = null;
  try {
    shape = widget?.chart().getShapeById(lineId);
  } catch {}
  if (shape) {
    setTimeout(() => {
      const points = shape.getPoints();
      const priceOrMarketCap = points?.[0]?.price;
      let priceUSD: number | undefined;
      let mcapUSD: number | undefined;
      let priceNative: number | undefined;
      let mcapNative: number | undefined;

      switch (true) {
        case datafeed instanceof SpotDatefeed: {
          if (settings.type === 'mcap') {
            if (settings.currency === 'sol') {
              mcapNative = priceOrMarketCap;
            } else {
              mcapUSD = priceOrMarketCap;
            }
          } else {
            if (settings.currency === 'sol') {
              priceNative = priceOrMarketCap / SpotDatefeed.priceMultiplier;
            } else {
              priceUSD = priceOrMarketCap / SpotDatefeed.priceMultiplier;
            }
          }
          break;
        }
        case datafeed instanceof HyperCoreDatefeed: {
          priceUSD = priceOrMarketCap / HyperCoreDatefeed.priceMultiplier;
          break;
        }
        case datafeed instanceof PerpsDatefeed: {
          priceUSD = priceOrMarketCap / PerpsDatefeed.priceMultiplier;
          break;
        }
      }

      const event = new TVLineMovedEvent({
        priceUSD,
        priceNative,
        mcapUSD,
        mcapNative,
        kind,
      });
      dispatchEvent(
        new CustomEvent(TVLineMovedEvent.type, {
          detail: event,
        }),
      );
    }, 0);
  }
}
