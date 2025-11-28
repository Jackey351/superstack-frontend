import { isHyperliquidTestnet } from '@/constants';
import { HyperliquidService } from './hyperliquidService';

export * from './types';
export * from './tradingViewService';
export * from './orderService';
export * from './hyperliquidService';

export const hyperliquidService = new HyperliquidService({
  isTestnet: isHyperliquidTestnet(),
});
