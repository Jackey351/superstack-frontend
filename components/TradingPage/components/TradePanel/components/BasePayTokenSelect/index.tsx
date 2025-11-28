import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { BaseToken, TradeIntent } from '@/services/OrderService/types';
import { useTradingPageContext } from '@/components/TradingPage/context';
import Balance from './Balance';

const BasePayTokenSelect = () => {
  const t = useTranslations();
  const { setCurrentBaseToken } = useTradingPageContext();
  const { payToken, tradingToken, tradeAction, baseTokenList } =
    useOrderService();

  const availableBasePayTokens = useMemo(() => {
    return baseTokenList.filter((token) =>
      tradingToken.availableBasePayTokens.includes(
        token.displaySymbol as BaseToken,
      ),
    );
  }, [baseTokenList, tradingToken.availableBasePayTokens]);

  if (tradeAction.intent === TradeIntent.Close) {
    return <Balance />;
  }

  return (
    <div className="-mb-0.5 flex items-center justify-between">
      <span className="text-xs text-slate-500">{t('Balance')}</span>
      <Select
        onValueChange={(value) => {
          if (value) {
            setCurrentBaseToken(tradingToken.chain, value as BaseToken);
          }
        }}
        value={payToken.displaySymbol}
      >
        <SelectTrigger className="h-auto! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
          <span className="text-xs">
            {payToken.balanceInNative} {payToken.displaySymbol}
          </span>
        </SelectTrigger>
        <SelectContent>
          {availableBasePayTokens.map((token) => (
            <SelectItem key={token.displaySymbol} value={token.displaySymbol}>
              {token.balanceInNative} {token.displaySymbol}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default BasePayTokenSelect;
