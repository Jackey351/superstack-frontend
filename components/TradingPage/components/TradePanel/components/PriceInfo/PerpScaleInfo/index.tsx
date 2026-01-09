import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import { calcPerpsScaleTradeOrders } from '@/services/OrderService/utils/calcScaleTradeOrders';
import numbro from 'numbro';
import CrossMarginInfo from '../CrossMarginInfo';

const PerpScaleInfo: FC = () => {
  const t = useTranslations();
  const { form, payToken, receiveToken } = useOrderService();
  const values = form.watch();
  const payAmountInUSD = BigNumber(values.core.pay.amountInUSD);
  const totalOrders = BigNumber(values.hyperliquid.scale.totalOrders);
  const sizeSkew = BigNumber(values.hyperliquid.scale.sizeSkew);
  const startPrice = BigNumber(values.hyperliquid.scale.startInUSD);
  const endPrice = BigNumber(values.hyperliquid.scale.endInUSD);
  const leverage = BigNumber(receiveToken.leverage);

  const { startSize, endSize, orderValue, marginRequired } =
    calcPerpsScaleTradeOrders({
      totalOrders,
      sizeSkew,
      startInUSD: startPrice,
      endInUSD: endPrice,
      leverage,
      payAmountInUSD,
      sizeDecimals: receiveToken.sizeDecimals,
    });

  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <CrossMarginInfo />
      <Row
        label={t('Start')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={
          startSize.isNaN() || !startSize.isFinite()
            ? 'N/A'
            : `${numbro(startSize.toString()).format({
                thousandSeparated: true,
                mantissa: 4,
              })} ${receiveToken.symbol} @ $${numbro(
                startPrice.toString(),
              ).format({
                thousandSeparated: true,
                mantissa: 2,
              })}`
        }
      />
      <Row
        label={t('End')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={
          endSize.isNaN() || !endSize.isFinite()
            ? 'N/A'
            : `${numbro(endSize.toString()).format({
                thousandSeparated: true,
                mantissa: 4,
              })} ${receiveToken.symbol} @ $${numbro(
                endPrice.toString(),
              ).format({
                thousandSeparated: true,
                mantissa: 2,
              })}`
        }
      />
      <Row
        label={t('Order Value')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={
          orderValue.isNaN()
            ? 'N/A'
            : `${numbro(orderValue.toString()).format({
                thousandSeparated: true,
                mantissa: 2,
              })} ${payToken.symbol}`
        }
      />
      <Row
        label={t('Margin required')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={
          marginRequired.isNaN()
            ? 'N/A'
            : `${numbro(marginRequired.toString()).format({
                thousandSeparated: true,
                mantissa: 2,
              })} ${payToken.symbol}`
        }
      />
    </div>
  );
};

export default PerpScaleInfo;
