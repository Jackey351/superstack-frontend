import React, { FC } from 'react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import {
  TokenChain,
  TradeAction,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import { useTradingPageContext } from '@/components/TradingPage/context';
import { isEqual } from 'lodash-es';

const TradeSideTab: FC = () => {
  const t = useTranslations();
  const { tradingToken, tradeAction } = useOrderService();
  const { setTradeAction } = useTradingPageContext();
  const isMobile = useIsMobile();

  if (isMobile) {
    return null;
  }

  let actions: Array<{
    tradeAction: TradeAction;
    text: string;
    className: string;
  }> = [];

  switch (tradingToken.chain) {
    case TokenChain.HyperPerps:
    case TokenChain.LighterPerps: {
      const longAction = { side: TradeSide.Long, intent: TradeIntent.Open };
      const shortAction = { side: TradeSide.Short, intent: TradeIntent.Open };
      const closeAction = {
        side:
          tradingToken.positionSide === TradeSide.Long
            ? TradeSide.Short
            : TradeSide.Long,
        intent: TradeIntent.Close,
      };
      actions = [
        {
          tradeAction: longAction,
          text: t('Long'),
          className: isEqual(tradeAction, longAction)
            ? 'bg-green-400/15 text-green-400 border-r border-white/3'
            : 'border-r border-transparent',
        },
        {
          tradeAction: shortAction,
          text: t('Short'),
          className: isEqual(tradeAction, shortAction)
            ? 'bg-red-400/15 text-red-400 border-x border-white/3'
            : 'border-x border-transparent',
        },
        {
          tradeAction: closeAction,
          text: t('Close'),
          className: isEqual(tradeAction, closeAction)
            ? 'bg-white/8 text-slate-50 border-l border-white/3'
            : 'border-l border-transparent',
        },
      ];
      break;
    }
    default: {
      const buyAction = { side: TradeSide.Long, intent: TradeIntent.Open };
      const sellAction = { side: TradeSide.Long, intent: TradeIntent.Close };
      actions = [
        {
          tradeAction: buyAction,
          text: t('Buy'),
          className: isEqual(tradeAction, buyAction)
            ? 'bg-green-400/15 text-green-400 border-r border-white/3'
            : 'border-r border-transparent',
        },
        {
          tradeAction: sellAction,
          text: t('Sell'),
          className: isEqual(tradeAction, sellAction)
            ? 'bg-red-400/15 text-red-400 border-l border-white/3'
            : 'border-l border-transparent',
        },
      ];
      break;
    }
  }

  return (
    <div className="border-white-200 flex h-9 items-center justify-between border-b">
      {actions.map((type, index) => (
        <button
          key={index}
          className={cn(
            'flex h-9 flex-1 cursor-pointer items-center justify-center text-slate-500',
            'transition-colors duration-200',
            type.className,
          )}
          onClick={() => setTradeAction(type.tradeAction)}
        >
          {type.text}
        </button>
      ))}
    </div>
  );
};

export default TradeSideTab;
