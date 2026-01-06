import { MouseEvent, useCallback } from 'react';
import { IOrderServiceContext, TokenChain, TradeIntent } from '../types';
import { SpotPresetCurrency } from '@/components/SpotPreset/formSchema';
import { toast } from 'sonner';
import BigNumber from 'bignumber.js';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';

export function useFormHandlers({
  calculator,
  payToken,
  receiveToken,
  closePosition,
  tradeAction,
}: {
  calculator: IOrderServiceContext['calculator'];
  payToken: IOrderServiceContext['payToken'];
  receiveToken: IOrderServiceContext['receiveToken'];
  closePosition: IOrderServiceContext['closePosition'];
  tradeAction: IOrderServiceContext['tradeAction'];
}) {
  const handleSellInitials = useCallback(
    async (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        const balanceInNative = BigNumber(payToken.balanceInNative);
        const sellInitialsInNative = BigNumber(payToken.sellInitialsInNative);
        if (
          sellInitialsInNative.isLessThanOrEqualTo(0) ||
          sellInitialsInNative.isNaN()
        ) {
          throw new Error('Invalid sell initial amount');
        }
        if (balanceInNative.isLessThan(sellInitialsInNative)) {
          throw new Error(
            'You do not have enough tokens to cover your initial position',
          );
        }
        const percent = sellInitialsInNative
          .div(balanceInNative)
          .times(100)
          .toString();
        const token = payToken.isBaseToken ? receiveToken : payToken;
        switch (token.chain) {
          case TokenChain.HyperPerps: {
            await closePosition({
              symbol: token.symbol,
              chain: TokenChain.HyperPerps,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.HyperCore: {
            await closePosition({
              universeName: token.universeName,
              chain: TokenChain.HyperCore,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.HyperEVM: {
            await closePosition({
              tokenMint: token.address,
              chain: TokenChain.HyperEVM,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.Solana: {
            await closePosition({
              tokenMint: token.address,
              chain: TokenChain.Solana,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          default: {
            throw new Error('Invalid order method');
          }
        }
      } catch (error) {
        toast.error((error as Error).message);
      }
    },
    [closePosition, payToken, receiveToken],
  );
  const handleClickPayQuickAmount = useCallback(
    (amount: string, currency: string | undefined) => () => {
      if (tradeAction.intent === TradeIntent.Open) {
        if (currency === SpotPresetCurrency.USD) {
          calculator.handlePayAmountInUSDChange({
            value: amount,
          });
        }
      } else {
        calculator.handlePayAmountInPercentageOfBalanceChange({
          value: amount,
        });
      }
    },
    [calculator, tradeAction.intent],
  );
  const handleResetToMidTPSLTriggerPrice = useCallback(
    (mode: 'sl' | 'tp') => (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const token = payToken.isBaseToken ? receiveToken : payToken;
      calculator[
        mode === 'sl'
          ? 'handleStopLossTriggerPriceChange'
          : 'handleTakeProfitTriggerPriceChange'
      ](
        [TokenChain.HyperPerps, TokenChain.HyperCore].includes(token.chain)
          ? formatPerpsPrice(
              BigNumber(receiveToken.currentPriceInUSD),
              token.sizeDecimals,
              token.chain === TokenChain.HyperPerps,
            )
          : receiveToken.currentPriceInUSD,
      );
    },
    [calculator, payToken, receiveToken],
  );
  const handleResetToMidTPSLPrice = useCallback(
    (mode: 'sl' | 'tp') => (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const token = payToken.isBaseToken ? receiveToken : payToken;
      calculator[
        mode === 'sl'
          ? 'handleStopLossPriceChange'
          : 'handleTakeProfitPriceChange'
      ](
        [TokenChain.HyperPerps, TokenChain.HyperCore].includes(token.chain)
          ? formatPerpsPrice(
              BigNumber(receiveToken.currentPriceInUSD),
              token.sizeDecimals,
              token.chain === TokenChain.HyperPerps,
            )
          : receiveToken.currentPriceInUSD,
      );
    },
    [calculator, payToken, receiveToken],
  );

  return {
    handleClickPayQuickAmount,
    handleResetToMidTPSLTriggerPrice,
    handleResetToMidTPSLPrice,
    handleSellInitials,
  };
}
