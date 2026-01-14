import { TickMarkType, UTCTimestamp } from 'lightweight-charts';

/** Compatible with ISeriesApi<'Area' | 'Candlestick'> */
export enum PriceChartType {
  LINE = 'Line chart',
  CANDLESTICK = 'Candlestick',
}

export enum ChartType {
  PRICE = 'Price',
  VOLUME = 'Volume',
  TVL = 'TVL',
  LIQUIDITY = 'Liquidity',
}

/**
 * Custom time formatter used to customize tick mark labels on the time scale.
 */
export function formatTickMarks(
  time: UTCTimestamp,
  tickMarkType: TickMarkType,
  locale: string,
): string {
  const date = new Date(time.valueOf() * 1000);
  switch (tickMarkType) {
    case TickMarkType.Year:
      return date.toLocaleString(locale, { year: 'numeric' });
    case TickMarkType.Month:
      return date.toLocaleString(locale, { month: 'short', year: 'numeric' });
    case TickMarkType.DayOfMonth:
      return date.toLocaleString(locale, { month: 'short', day: 'numeric' });
    case TickMarkType.Time:
      return date.toLocaleString(locale, {
        hour: 'numeric',
        minute: 'numeric',
      });
    case TickMarkType.TimeWithSeconds:
      return date.toLocaleString(locale, {
        hour: 'numeric',
        minute: 'numeric',
        second: '2-digit',
      });
    default:
      return '';
  }
}

export function roundRect({
  ctx,
  x,
  y,
  w,
  h,
  radii,
}: {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  w: number;
  h: number;
  radii?: number | DOMPointInit | Iterable<number | DOMPointInit>;
}): void {
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radii);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
}

interface BitmapPositionLength {
  position: number;
  length: number;
}

function centreOffset(lineBitmapWidth: number): number {
  return Math.floor(lineBitmapWidth * 0.5);
}

export function positionsLine({
  positionMedia,
  pixelRatio,
  desiredWidthMedia = 1,
  widthIsBitmap = false,
}: {
  positionMedia: number;
  pixelRatio: number;
  desiredWidthMedia?: number;
  widthIsBitmap?: boolean;
}): BitmapPositionLength {
  const scaledPosition = Math.round(pixelRatio * positionMedia);
  const lineBitmapWidth = widthIsBitmap
    ? desiredWidthMedia
    : Math.round(desiredWidthMedia * pixelRatio);
  const offset = centreOffset(lineBitmapWidth);
  const position = scaledPosition - offset;
  return { position, length: lineBitmapWidth };
}

export function positionsBox({
  position1Media,
  position2Media,
  pixelRatio,
}: {
  position1Media: number;
  position2Media: number;
  pixelRatio: number;
}): BitmapPositionLength {
  const scaledPosition1 = Math.round(pixelRatio * position1Media);
  const scaledPosition2 = Math.round(pixelRatio * position2Media);
  return {
    position: Math.min(scaledPosition1, scaledPosition2),
    length: Math.abs(scaledPosition2 - scaledPosition1),
  };
}
