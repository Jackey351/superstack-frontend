import React, { FC, useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import BigNumber from 'bignumber.js';
import { Loader2 } from 'lucide-react';
import { OrderType, TokenChain } from '@/services/OrderService/types';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { usePositions } from '@/hooks/use-positions';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

const SubmitButton: FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const t = useTranslations();
  const [isLoading, setIsLoading] = useState(false);
  const { form, closePosition, tradingToken, orderType, tradeAction } =
    useOrderService();
  const { accountMode } = useCrossMargin();
  const isUnifiedMode = accountMode === AccountMode.Unified;
  const { perpsPositionsData } = usePositions();
  const payAmountInPercentOfBalance = form.watch(
    'core.pay.amountInPercentageOfBalance',
  );
  const payPriceInUSD = BigNumber(form.watch('core.pay.priceInUSD'));
  const receiveAmountInNative = BigNumber(
    form.watch('core.receive.amountInNative'),
  );

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      let type: 'limit' | 'market';
      if (orderType === OrderType.LIMIT) {
        type = 'limit';
      } else if (orderType === OrderType.MARKET) {
        type = 'market';
      } else {
        throw new Error('Invalid order type');
      }
      switch (tradingToken.chain) {
        case TokenChain.HyperPerps: {
          const position = perpsPositionsData.find(
            (row) => row.position.coin === tradingToken.symbol,
          );
          if (!position) {
            throw new Error(t('Position not found'));
          }
          await closePosition({
            symbol: tradingToken.symbol,
            chain: TokenChain.HyperPerps,
            type,
            limitPriceInUSD: payPriceInUSD.toString(),
            percent: payAmountInPercentOfBalance,
          });
          break;
        }
        case TokenChain.HyperCore: {
          await closePosition({
            pairName: tradingToken.pairNameForHypercore,
            chain: TokenChain.HyperCore,
            type,
            limitPriceInUSD: payPriceInUSD.toString(),
            percent: payAmountInPercentOfBalance,
          });
          break;
        }
        case TokenChain.HyperEVM: {
          await closePosition({
            tokenMint: tradingToken.address,
            chain: TokenChain.HyperEVM,
            type,
            limitPriceInUSD: payPriceInUSD.toString(),
            percent: payAmountInPercentOfBalance,
          });
          break;
        }
        case TokenChain.Solana: {
          await closePosition({
            tokenMint: tradingToken.address,
            chain: TokenChain.Solana,
            type,
            limitPriceInUSD: payPriceInUSD.toString(),
            percent: payAmountInPercentOfBalance,
          });
          break;
        }
      }
      onClose();
      toast.success(t('Close position order placed successfully'));
    } catch (error) {
      console.error(error);
      toast.error(String(error));
    } finally {
      setIsLoading(false);
    }
  }, [
    closePosition,
    onClose,
    payAmountInPercentOfBalance,
    payPriceInUSD,
    perpsPositionsData,
    t,
    tradingToken.address,
    tradingToken.chain,
    tradingToken.pairNameForHypercore,
    tradingToken.symbol,
    orderType,
  ]);

  let disabled = false;
  let text = t('Confirm');
  if (payPriceInUSD.isNaN() || payPriceInUSD.isLessThanOrEqualTo(0)) {
    disabled = true;
  }
  if (
    isUnifiedMode &&
    !tradingToken.availableUnifiedModeOrderTypes[tradeAction.intent].includes(
      orderType,
    )
  ) {
    disabled = true;
    text = t('order_type_unavailable_in_unified_mode');
  }
  if (
    receiveAmountInNative.isNaN() ||
    receiveAmountInNative.isLessThanOrEqualTo(0)
  ) {
    disabled = true;
  }
  if (BigNumber(payAmountInPercentOfBalance).isGreaterThan(100)) {
    disabled = true;
    text = t('Insufficient balance');
  }
  if (isLoading) {
    disabled = true;
  }

  return (
    <Button
      onClick={handleSubmit}
      disabled={disabled}
      className="h-10 rounded-full"
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {text}
    </Button>
  );
};

export default SubmitButton;
