import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import {
  BaseToken,
  TokenView,
  TradeIntent,
} from '@/services/OrderService/types';
import { useTradingPageContext } from '@/components/TradingPage/context';
import Balance from './Balance';
import SolIcon from '@/components/SolIcon';
import HyperliquidIcon from '@/components/HyperliquidIcon';
import LighterIcon from '@/components/LighterIcon';
import { IS_PROD_ENV } from '@/constants';
import { isEqual } from 'lodash-es';

const tokenIconMap = {
  [BaseToken.SOL]: <SolIcon className="size-4" />,
  [BaseToken.HYPE]: <HyperliquidIcon className="size-4" />,
  [BaseToken.HyperPerpsUSDC]: <HyperliquidIcon className="size-4" />,
  [BaseToken.HyperSpotUSDC]: <HyperliquidIcon className="size-4" />,
  [BaseToken.LighterPerpsUSDC]: <LighterIcon className="size-4" />,
  [BaseToken.SolanaUSDC]: <SolIcon className="size-4" />,
  [BaseToken.HyperSpotUSDE]: <HyperliquidIcon className="size-4" />,
  [BaseToken.HyperSpotUSDH]: <HyperliquidIcon className="size-4" />,
  [BaseToken.Placeholder]: <></>,
};

const BasePayTokenSelect = () => {
  const t = useTranslations();
  const [availableBasePayTokens, setAvailableBasePayTokens] = useState<
    TokenView[]
  >([]);
  const { setCurrentBaseTokenForOpenPosition } = useTradingPageContext();
  const { payToken, tradingToken, tradeAction, baseTokenList } =
    useOrderService();

  useEffect(() => {
    if (!tradingToken.isTruelyResolved) {
      return;
    }
    const availableBasePayTokens = baseTokenList
      .filter((token) =>
        tradingToken.availableBasePayTokens.includes(token.id as BaseToken),
      )
      .toSorted((a, b) => {
        if (
          [BaseToken.HyperSpotUSDE, BaseToken.HyperSpotUSDH].includes(
            a.id as BaseToken,
          )
        ) {
          return -200;
        }
        if (a.chain === tradingToken.chain) {
          return -100;
        }
        return a.displaySymbol.localeCompare(b.displaySymbol);
      });
    setAvailableBasePayTokens((prev) => {
      if (isEqual(prev, availableBasePayTokens)) {
        return prev;
      }
      return availableBasePayTokens;
    });
  }, [
    availableBasePayTokens,
    baseTokenList,
    tradingToken.availableBasePayTokens,
    tradingToken.chain,
    tradingToken.isTruelyResolved,
  ]);

  if (tradeAction.intent === TradeIntent.Close) {
    return <Balance />;
  }

  return (
    <div className="-mb-0.5 flex items-center justify-between">
      <span className="text-xs text-slate-500">{t('Balance')}</span>
      <Select
        onValueChange={(value) => {
          if (value) {
            setCurrentBaseTokenForOpenPosition(value as BaseToken);
          }
        }}
        value={payToken.id}
      >
        <SelectTrigger className="h-auto! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
          <span className="flex items-center justify-end gap-1 text-xs">
            {payToken.balanceInNative} {payToken.displaySymbol}{' '}
            {!IS_PROD_ENV && <>{tokenIconMap[payToken.id as BaseToken]}</>}
          </span>
        </SelectTrigger>
        <SelectContent align="end">
          {availableBasePayTokens.map((token) => (
            <SelectItem
              key={token.id}
              value={token.id}
              className="flex items-center justify-end gap-1"
            >
              {token.balanceInNative} {token.displaySymbol}
              {!IS_PROD_ENV && <>{tokenIconMap[token.id as BaseToken]}</>}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default BasePayTokenSelect;
