import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TokenChain } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

export function useClosePosition() {
  const t = useTranslations();
  const [closePositionLoading, setClosePositionLoading] = useState(
    new Set<string>(),
  );

  const { tradingToken, closePosition } = useOrderService();

  const handleClosePosition = useCallback(
    async (percent: string) => {
      const loadingToast = toast.loading(t('Placing_order_message'));
      try {
        setClosePositionLoading((prev) => {
          prev.add(percent);
          return new Set(prev);
        });

        switch (tradingToken.chain) {
          case TokenChain.HyperPerps: {
            await closePosition({
              symbol: tradingToken.symbol,
              chain: TokenChain.HyperPerps,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.HyperCore: {
            await closePosition({
              universeName: tradingToken.universeName,
              chain: TokenChain.HyperCore,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.HyperEVM: {
            await closePosition({
              tokenMint: tradingToken.address,
              chain: TokenChain.HyperEVM,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
          case TokenChain.Solana: {
            await closePosition({
              tokenMint: tradingToken.address,
              chain: TokenChain.Solana,
              type: 'market',
              limitPriceInUSD: '0',
              percent,
            });
            break;
          }
        }
        toast.success(t('Close position order placed successfully'), {
          id: loadingToast,
        });
      } catch (error) {
        toast.error((error as Error).message, {
          id: loadingToast,
        });
      } finally {
        setClosePositionLoading((prev) => {
          prev.delete(percent);
          return new Set(prev);
        });
      }
    },
    [
      t,
      tradingToken.chain,
      tradingToken.symbol,
      tradingToken.universeName,
      tradingToken.address,
      closePosition,
    ],
  );

  const handleClosePositionRef = useRef(handleClosePosition);

  useEffect(() => {
    handleClosePositionRef.current = handleClosePosition;
  }, [handleClosePosition]);
  useEffect(() => {
    const closePositionListener = (e: CustomEvent<{ percent: string }>) => {
      handleClosePositionRef.current(e.detail.percent);
    };

    window.addEventListener(
      'instantTradeClosePosition',
      closePositionListener as EventListener,
    );

    return () => {
      window.removeEventListener(
        'instantTradeClosePosition',
        closePositionListener as EventListener,
      );
    };
  }, []);

  return useMemo(
    () => ({
      handleClosePosition,
      closePositionLoading,
    }),
    [handleClosePosition, closePositionLoading],
  );
}
