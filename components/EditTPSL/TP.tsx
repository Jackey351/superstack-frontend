import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import AmountInput from '../AmountInput';
import TPSLTypeSelect from '../TradingPage/components/TradePanel/components/TPSL/TPSLTypeSelect';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import CurrentTPSLOrder from './CurrentTPSLOrder';
import { useEditTPSLContext } from './context';

const TP: FC = () => {
  const { alreadyHasTPOrder } = useEditTPSLContext();
  const { form, calculator, tradingToken } = useOrderService();

  const tpValueType = form.watch('tpsl.tp.valueType');
  const gainPricePercent = form.watch('tpsl.tp.gainInPercentage');
  const expectedGain = BigNumber(tradingToken.balanceInUSD)
    .multipliedBy(gainPricePercent)
    .div(100);

  return (
    <>
      <CurrentTPSLOrder type="tp" />
      {!alreadyHasTPOrder && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <AmountInput
              form={form}
              onChange={calculator.handleTakeProfitTriggerPriceChange}
              name={`tpsl.tp.triggerPriceInUSD`}
              placeholder="0.0"
              min={0}
              title="TP Price"
              size="sm"
              prefix="$"
              prefixClassName="text-sm"
              inputClassName="text-sm [&::placeholder]:font-sans"
              suffixClassName="text-xs"
              className="border border-white/5 bg-[#0A0A0B]/50"
              shouldRestoreInvalidValueOnBlur={false}
              isAllowed={(values) =>
                tradingToken.validators.price?.(values.value) ?? true
              }
            />
            <AmountInput
              form={form}
              onChange={
                tpValueType === 'price'
                  ? calculator.handleGainPriceChange
                  : calculator.handleGainPricePercentChange
              }
              title="Gain"
              size="sm"
              prefix={tpValueType === 'price' ? '$' : ''}
              inputClassName="text-sm [&::placeholder]:font-sans"
              prefixClassName="text-sm"
              suffixClassName="text-xs"
              name={
                tpValueType === 'price'
                  ? 'tpsl.tp.gainInUSD'
                  : 'tpsl.tp.gainInPercentage'
              }
              key={tpValueType}
              placeholder="0.0"
              min={0}
              suffix={
                <TPSLTypeSelect
                  mode="tp"
                  form={form}
                  triggerClassName="text-slate-500"
                />
              }
              shouldRestoreInvalidValueOnBlur={false}
              className="border border-white/5 bg-[#0A0A0B]/50"
              isAllowed={
                tpValueType === 'price'
                  ? (values) =>
                      tradingToken.validators.price?.(values.value) ?? true
                  : undefined
              }
            />
          </div>
          {!expectedGain.isNaN() && (
            <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
              Expected profit: $
              {numbro(expectedGain.toNumber()).format({
                thousandSeparated: true,
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default TP;
