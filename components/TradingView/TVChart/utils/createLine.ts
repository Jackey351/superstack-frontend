import {
  IChartingLibraryWidget,
  ILineDataSourceApi,
} from '@/public/charting_library/charting_library';
import { ITradingViewChartSettings } from '../types';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { TVLineKind, TVShowLineEvent } from './events';
import { LineIdMap } from '../setups/subscribeToLineChange';

const lineMap = {
  [TVLineKind.AverageBuy]: {
    color: '#689D49',
  },
  [TVLineKind.AverageSell]: {
    color: '#BF5E40',
  },
  [TVLineKind.Limit]: {
    color: '#868686',
  },
  [TVLineKind.OpenOrder]: {
    color: '#0092ff',
  },
  [TVLineKind.OpenSLOrder]: {
    color: '#0092ff',
  },
  [TVLineKind.OpenTPOrder]: {
    color: '#0092ff',
  },
  [TVLineKind.TPTrigger]: {
    color: '#868686',
  },
  [TVLineKind.SLTrigger]: {
    color: '#868686',
  },
  [TVLineKind.TPPrice]: {
    color: '#868686',
  },
  [TVLineKind.SLPrice]: {
    color: '#868686',
  },
  [TVLineKind.LiquidationPrice]: {
    color: '#868686',
  },
  [TVLineKind.PositionLiquidationPrice]: {
    color: '#E7A203',
  },
};

export async function createLine({
  widget,
  settings,
  datafeed,
  event,
  lineIdMapRef,
}: {
  widget: IChartingLibraryWidget;
  settings: ITradingViewChartSettings;
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed;
  event: CustomEvent<TVShowLineEvent>;
  lineIdMapRef: React.RefObject<LineIdMap>;
}) {
  let price = 0;
  switch (true) {
    case datafeed instanceof SpotDatefeed: {
      if (settings.type === 'mcap') {
        if (settings.currency === 'sol') {
          price = event.detail.mcapNative!;
        } else {
          price = event.detail.mcapUSD!;
        }
      } else {
        if (settings.currency === 'sol') {
          price = event.detail.priceNative! * SpotDatefeed.priceMultiplier;
        } else {
          price = event.detail.priceUSD! * SpotDatefeed.priceMultiplier;
        }
      }
      break;
    }
    case datafeed instanceof HyperCoreDatefeed: {
      price = event.detail.priceUSD! * HyperCoreDatefeed.priceMultiplier;
      break;
    }
    case datafeed instanceof PerpsDatefeed: {
      price = event.detail.priceUSD! * PerpsDatefeed.priceMultiplier;
      break;
    }
  }

  const { kind, orderId } = event.detail;

  const [lineId] =
    lineIdMapRef.current
      .entries()
      .find(([_, value]) => value.kind === kind && value.orderId === orderId) ??
    [];

  let shape: ILineDataSourceApi | null | undefined = null;
  try {
    shape = lineId && widget?.chart().getShapeById(lineId);
  } catch {}

  if (shape) {
    const points = shape.getPoints();
    const priceOrMarketCap = points?.[0]?.price;
    if (price !== priceOrMarketCap) {
      shape.setPoints([
        {
          price,
          time: Date.now() / 1000 - 500,
        },
      ]);
    }
  } else {
    await widget
      ?.activeChart()
      .createShape(
        {
          price,
          time: Date.now() / 1000 - 500,
        },
        {
          disableSave: true,
          shape: 'horizontal_line',
          lock: !event.detail.draggable,
          disableSelection: true,
          zOrder: 'top',
          overrides: {
            linecolor: lineMap[event.detail.kind].color,
            linewidth: 1,
            linestyle: 2,
            text: event.detail.text,
            showLabel: true,
            horzLabelsAlign: 'right',
            textcolor: lineMap[event.detail.kind].color,
            vertLabelsAlign: 'bottom',
          },
        },
      )
      .then((id) => {
        lineIdMapRef.current.set(id, { kind, orderId });
      });
  }
}
