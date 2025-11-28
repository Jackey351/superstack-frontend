import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import {
  IChartingLibraryWidget,
  LibrarySymbolInfo,
} from '@/public/charting_library/charting_library';
import { ITradingViewChartSettings } from '../types';
import { formatCandleNumber } from '@/components/DisplayNumber';
import { getMaxPriceDecimals } from '@/lib/perpsPriceFormatter';

function adjustDecimals({
  widget,
  datafeed,
}: {
  widget: IChartingLibraryWidget;
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed;
}) {
  const priceScale = widget
    .activeChart()
    .getPanes()[0]
    .getMainSourcePriceScale();
  const range = priceScale?.getVisiblePriceRange();

  const maxDecimals = getMaxPriceDecimals(
    datafeed.config.sizeDecimals,
    datafeed instanceof PerpsDatefeed,
  );
  const divisor = (
    datafeed instanceof PerpsDatefeed
      ? PerpsDatefeed
      : datafeed instanceof HyperCoreDatefeed
        ? HyperCoreDatefeed
        : SpotDatefeed
  ).priceMultiplier;

  if (range?.to && range?.from) {
    const spanHuman = Math.abs(range.to - range.from) / divisor;
    if (Number.isFinite(spanHuman) && spanHuman > 0) {
      const desiredDecimals = Math.max(
        0,
        Math.max(maxDecimals, Math.ceil(-Math.log10(spanHuman)) + 2),
      );
      return desiredDecimals;
    }
  }
  return maxDecimals;
}
export function priceFormatterFactory({
  widget,
  symbolInfo,
  datafeed,
  settings,
}: {
  widget: IChartingLibraryWidget;
  symbolInfo: LibrarySymbolInfo | null;
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed;
  settings: ITradingViewChartSettings;
}) {
  if (symbolInfo?.format !== 'price') {
    return null;
  }

  let format: (price: number) => string = () => '';

  switch (true) {
    case datafeed instanceof SpotDatefeed: {
      format = (price: number) => {
        const decimalsCount = adjustDecimals({ widget, datafeed });
        const isPrice = settings.type === 'price';

        return formatCandleNumber({
          amount: price / (isPrice ? SpotDatefeed.priceMultiplier : 1),
          decimalsCount,
        });
      };
      break;
    }
    case datafeed instanceof HyperCoreDatefeed: {
      format = (price: number) => {
        const decimalsCount = adjustDecimals({ widget, datafeed });
        const isPrice = settings.type === 'price';
        if (isPrice) {
          // return formatPerpsPrice(
          //   BigNumber(price / HyperCoreDatefeed.priceMultiplier),
          //   datafeed.config.sizeDecimals ?? 6,
          //   false,
          // );
          return formatCandleNumber({
            amount: price / HyperCoreDatefeed.priceMultiplier,
            decimalsCount,
          });
        }
        return formatCandleNumber({
          amount: price / HyperCoreDatefeed.priceMultiplier,
          decimalsCount,
        });
      };
      break;
    }
    case datafeed instanceof PerpsDatefeed: {
      format = (price: number) => {
        const decimalsCount = adjustDecimals({ widget, datafeed });
        return formatCandleNumber({
          amount: price / PerpsDatefeed.priceMultiplier,
          // formatPerpsPrice(
          //   BigNumber(price / PerpsDatefeed.priceMultiplier),
          //   datafeed.config.sizeDecimals,
          //   true,
          // ),
          decimalsCount,
        });
      };
      break;
    }
  }

  return {
    format,
  };
}
