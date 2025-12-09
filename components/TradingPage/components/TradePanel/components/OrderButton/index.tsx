import React, { FC, useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { OrderType } from '@/services/OrderService/types';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useActiveWallet } from '@/context/wallet';
import { useTranslations } from 'next-intl';
import { useButtonStatus } from './useButtonStatus';
import { useIsExported } from '@/context/exported';
import Tooltip from '@/components/Tooltip';
import { useWalletConnectContext } from '@/components/WalletConnect/context';
import { useTradingPageContext } from '@/components/TradingPage/context';

const OrderButton: FC<{
  className?: string;
  setLoading: (isLoading: boolean) => void;
}> = ({ className, setLoading }) => {
  const t = useTranslations();
  const [isMounted, setIsMounted] = useState(false);
  const { wallet } = useActiveWallet();
  const { setIsOpen } = useWalletConnectContext();
  const { setCurrentBaseToken } = useTradingPageContext();
  const {
    placeMarketOrder,
    placeLimitOrder,
    placeStopLossOrder,
    placeScaleOrder,
    placeTwapOrder,
    orderType,
    tradingToken,
    isOpenPosition,
    calculator,
  } = useOrderService();

  const { disabled, buttonText, buttonVariant } = useButtonStatus();

  const [isExported] = useIsExported();

  const handleClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        if (!wallet?.solanaAddress) {
          // connect();
          setIsOpen(true);
          return;
        }

        setLoading(true);
        switch (orderType) {
          case OrderType.LIMIT: {
            await placeLimitOrder();
            break;
          }
          case OrderType.MARKET: {
            await placeMarketOrder();
            break;
          }
          case OrderType.STOP_MARKET: {
            await placeStopLossOrder();
            break;
          }
          case OrderType.STOP_LIMIT: {
            await placeStopLossOrder();
            break;
          }
          case OrderType.SCALE: {
            await placeScaleOrder();
            break;
          }
          case OrderType.TWAP: {
            await placeTwapOrder();
            break;
          }
        }

        // Reset input after successful close
        if (!isOpenPosition) {
          calculator.handlePayAmountInUSDChange?.({ value: '0' });
        }

        // form.reset({
        //   ...form.getValues(),
        //   ...resetableDefaultValues,
        // });
      } catch (error) {
        setTimeout(() => {
          toast.dismiss();
          toast.error(
            (error as Error)?.message || String(error) || 'Transaction failed',
          );
        }, 0);
        setCurrentBaseToken(
          tradingToken.chain,
          tradingToken.availableBasePayTokens[0],
        );
      } finally {
        setLoading(false);
      }
    },
    [
      orderType,
      placeLimitOrder,
      placeMarketOrder,
      placeScaleOrder,
      placeStopLossOrder,
      placeTwapOrder,
      setCurrentBaseToken,
      setIsOpen,
      setLoading,
      tradingToken.availableBasePayTokens,
      tradingToken.chain,
      wallet?.solanaAddress,
      isOpenPosition,
      calculator,
    ],
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  if (isExported) {
    return (
      <div className="mx-3 pt-3 pb-4 md:pb-3">
        <Tooltip
          trigger={
            <div>
              <Button
                key="2"
                variant="default"
                disabled
                className={cn(
                  'h-12 w-full rounded-md bg-white/8 py-0 text-base font-medium text-slate-300 md:h-9 md:text-sm',
                  className,
                )}
              >
                <span>{t('Account Restricted')}</span>
              </Button>
            </div>
          }
        >
          {t('restricted_from_export')}
        </Tooltip>
      </div>
    );
  }

  return (
    <div className="mx-3 pt-3 pb-4 md:pb-3">
      {wallet?.solanaAddress ? (
        <Button
          key="1"
          onClick={handleClick}
          variant={buttonVariant}
          className={cn(
            'h-12 w-full rounded-md py-0 text-base font-medium text-black md:h-9 md:text-sm',
            disabled && 'opacity-50',
            className,
          )}
          disabled={disabled}
        >
          <span>{buttonText}</span>
        </Button>
      ) : (
        <Button
          key="2"
          onClick={handleClick}
          variant="default"
          className={cn(
            'h-12 w-full rounded-md py-0 text-base font-medium text-white md:h-9 md:text-sm',
            className,
          )}
        >
          <span>{t('Sign In')}</span>
        </Button>
      )}
    </div>
  );
};

export default OrderButton;
