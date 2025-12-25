import React, { useEffect } from 'react';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { cn } from '@/lib/utils';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import BigNumber from 'bignumber.js';
import {
  TVHideLineEvent,
  TVLineKind,
  TVShowLineEvent,
} from '@/components/TradingView/TVChart/utils/events';
import { useUpdateLeverage } from '@/hooks/use-update-leverage';
import { Loader2 } from 'lucide-react';
import numbro from 'numbro';
import { useReduceOnlyCap } from '../../ReduceOnly/useReduceOnlyCap';
import { useLiquidationPrice } from '@/hooks/use-liquidation-price';

const LiquidationPrice = () => {
  const { form, isOpenPosition, tradingToken, orderType, isLongOrder } =
    useOrderService();
  const { isUpdatingLeverage, isCommittingLeverage } = useUpdateLeverage();
  const t = useTranslations();
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const reduceOnly = form.watch('hyperliquid.reduceOnly');
  const receivePriceInUSD = form.watch('core.receive.priceInUSD');
  const { hasOppositePosition } = useReduceOnlyCap(reduceOnly);

  const liquidationPrice = useLiquidationPrice({
    tradingToken,
    size: receiveAmountInNative,
    orderType,
    isBuyOrder: isLongOrder,
    isReduceOnly: reduceOnly,
    isOpenPosition,
    receivePriceInUSD,
  });
  useEffect(() => {
    if (
      liquidationPrice &&
      !isUpdatingLeverage &&
      !isCommittingLeverage &&
      !Number.isNaN(liquidationPrice)
    ) {
      const event = new TVShowLineEvent({
        priceUSD: liquidationPrice,
        priceNative: undefined,
        mcapUSD: undefined,
        mcapNative: undefined,
        draggable: false,
        kind: TVLineKind.LiquidationPrice,
        text: tradingToken.hasPosition
          ? t('New Liquidation Price')
          : t('Liquidation Price'),
        orderId: undefined,
      });
      dispatchEvent(
        new CustomEvent(TVShowLineEvent.type, {
          detail: event,
        }),
      );
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.LiquidationPrice,
            orderId: undefined,
          }),
        }),
      );
    }
  }, [
    liquidationPrice,
    t,
    isUpdatingLeverage,
    isCommittingLeverage,
    tradingToken.hasPosition,
  ]);

  return (
    <Row
      label={t('Liquidation Price')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]', {
        'text-slate-500':
          liquidationPrice === null || Number.isNaN(liquidationPrice),
      })}
      value={
        isCommittingLeverage ? (
          <Loader2 className="text-brand-primary size-3 animate-spin" />
        ) : reduceOnly && !hasOppositePosition ? (
          '—'
        ) : liquidationPrice !== null && !Number.isNaN(liquidationPrice) ? (
          `$${numbro(
            formatPerpsPrice(
              BigNumber(liquidationPrice),
              tradingToken.sizeDecimals,
              true,
            ),
          ).format({
            thousandSeparated: true,
            mantissa: 2,
          })}`
        ) : (
          '—'
        )
      }
    />
  );
};

export default LiquidationPrice;
