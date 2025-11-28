import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import AmountInput from '../AmountInput';
import TPSLTypeSelect from '../TradingPage/components/TradePanel/components/TPSL/TPSLTypeSelect';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import CurrentTPSLOrder from './CurrentTPSLOrder';
import { useEditTPSLContext } from './context';

const SL: FC = () => {
  const { form, calculator, tradingToken } = useOrderService();
  const { alreadyHasSLOrder } = useEditTPSLContext();

  const slValueType = form.watch('tpsl.sl.valueType');
  const lossPricePercent = form.watch('tpsl.sl.lossInPercentage');
  const expectedLoss = BigNumber(tradingToken.balanceInUSD)
    .multipliedBy(lossPricePercent)
    .div(100);

  return (
    <>
      <CurrentTPSLOrder type="sl" />
      {!alreadyHasSLOrder && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <AmountInput
              form={form}
              onChange={calculator.handleStopLossTriggerPriceChange}
              name={`tpsl.sl.triggerPriceInUSD`}
              placeholder="0.0"
              title="SL Price"
              size="sm"
              prefix="$"
              prefixClassName="text-sm"
              inputClassName="text-sm [&::placeholder]:font-sans"
              suffixClassName="text-xs"
              min={0}
              shouldRestoreInvalidValueOnBlur={false}
              className="border border-white/5 bg-[#0A0A0B]/50"
              isAllowed={(values) =>
                tradingToken.validators.price?.(values.value) ?? true
              }
            />
            <AmountInput
              form={form}
              onChange={
                slValueType === 'price'
                  ? calculator.handleLossPriceChange
                  : calculator.handleLossPricePercentChange
              }
              title="Loss"
              size="sm"
              prefix={slValueType === 'price' ? '$' : ''}
              prefixClassName="text-sm"
              inputClassName="text-sm [&::placeholder]:font-sans"
              suffixClassName="text-xs"
              key={slValueType}
              name={
                slValueType === 'price'
                  ? 'tpsl.sl.lossInUSD'
                  : 'tpsl.sl.lossInPercentage'
              }
              placeholder="0.0"
              min={0}
              suffix={
                <TPSLTypeSelect
                  mode="sl"
                  form={form}
                  triggerClassName="text-slate-500"
                />
              }
              shouldRestoreInvalidValueOnBlur={false}
              className="border border-white/5 bg-[#0A0A0B]/50"
              isAllowed={
                slValueType === 'price'
                  ? (values) =>
                      tradingToken.validators.price?.(values.value) ?? true
                  : undefined
              }
            />
          </div>
          {!expectedLoss.isNaN() && (
            <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
              Expected loss: $
              {numbro(expectedLoss.toNumber()).format({
                thousandSeparated: true,
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default SL;
