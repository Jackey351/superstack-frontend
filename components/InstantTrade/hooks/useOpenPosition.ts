import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TokenChain } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

export function useOpenPosition() {
  const t = useTranslations();
  const [openPositionLoading, setOpenPositionLoading] = useState(
    new Set<string>(),
  );

  const { placeMarketOrder, calculator, tradingToken } = useOrderService();

  const handleOpenPosition = useCallback(
    async (params: { amountInUSD: string }) => {
      const loadingToast = toast.loading(t('Placing_order_message'));
      try {
        setOpenPositionLoading((prev) => {
          prev.add(params.amountInUSD);
          return new Set(prev);
        });

        switch (tradingToken.chain) {
          case TokenChain.HyperPerps: {
            calculator.handlePayAmountInUSDChange({
              value: params.amountInUSD,
            });
            await placeMarketOrder(false);
            break;
          }
          case TokenChain.HyperCore:
          case TokenChain.HyperEVM:
          case TokenChain.Solana: {
            calculator.handlePayAmountInUSDChange({
              value: params.amountInUSD,
            });
            await placeMarketOrder(false);
            break;
          }
        }
        toast.success(t('Order placed successfully'), {
          id: loadingToast,
        });
      } catch (error) {
        toast.error((error as Error).message, {
          id: loadingToast,
        });
      } finally {
        setOpenPositionLoading((prev) => {
          prev.delete(params.amountInUSD);
          return new Set(prev);
        });
      }
    },
    [calculator, placeMarketOrder, tradingToken.chain, t],
  );

  const handleOpenPositionRef = useRef(handleOpenPosition);

  useEffect(() => {
    handleOpenPositionRef.current = handleOpenPosition;
  }, [handleOpenPosition]);
  useEffect(() => {
    const openPositionListener = (e: CustomEvent<{ amountInUSD: string }>) => {
      handleOpenPositionRef.current(e.detail);
    };

    window.addEventListener(
      'instantTradeOpenPosition',
      openPositionListener as EventListener,
    );

    return () => {
      window.removeEventListener(
        'instantTradeOpenPosition',
        openPositionListener as EventListener,
      );
    };
  }, []);

  return useMemo(
    () => ({
      handleOpenPosition,
      openPositionLoading,
    }),
    [handleOpenPosition, openPositionLoading],
  );
}
