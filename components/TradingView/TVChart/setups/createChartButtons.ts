import { IChartingLibraryWidget } from '@/public/charting_library/charting_library';
import {
  TVCurrencyChangedEvent,
  TVPriceTypeChangedEvent,
} from '../utils/events';
import { ITradingViewChartSettings } from '../types';

const brandPrimary = 'hsl(204, 100%, 50%)';

export function createChartButtons(
  widget: IChartingLibraryWidget,
  settings: ITradingViewChartSettings,
) {
  widget.headerReady().then(() => {
    const currencyButton = widget.createButton();
    // <span style="color: ${settings.currency === 'sol' ? brandPrimary : ''}">SOL</span>
    // /
    currencyButton.innerHTML = `
      <span class="">
        <span style="color: ${settings.currency === 'usd' ? brandPrimary : ''}">USD</span>
      </span>
    `;
    currencyButton.addEventListener('click', () => {
      setTimeout(() => {
        dispatchEvent(
          new CustomEvent(TVCurrencyChangedEvent.type, {
            detail: new TVCurrencyChangedEvent(
              settings.currency === 'sol' ? 'usd' : 'sol',
            ),
          }),
        );
      }, 500);
    });

    const typeButton = widget.createButton();
    // <span style="color: ${settings.type === 'mcap' ? brandPrimary : ''}">MarketCap</span>
    // /
    typeButton.innerHTML = `
      <span class="">
        <span style="color: ${settings.type === 'price' ? brandPrimary : ''}">Price</span>
      </span>
    `;
    typeButton.addEventListener('click', () => {
      setTimeout(() => {
        dispatchEvent(
          new CustomEvent(TVPriceTypeChangedEvent.type, {
            detail: new TVPriceTypeChangedEvent(
              settings.type === 'mcap' ? 'price' : 'mcap',
            ),
          }),
        );
      }, 500);
    });
  });
}
