import AmountInput from '@/components/AmountInput';
import { checkPerpsPriceIsValid } from '@/lib/perpsPriceFormatter';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import {
  IOrderServiceContext,
  TokenChain,
} from '@/services/OrderService/types';
import BigNumber from 'bignumber.js';
import React, { FC } from 'react';

const HyperScale: FC<{
  form: IOrderServiceContext['form'];
}> = ({ form }) => {
  const { receiveToken } = useOrderService();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.scale.startInUSD"
          onChange={(value) => {
            form.setValue('hyperliquid.scale.startInUSD', value);
          }}
          title="Start (USD)"
          placeholder="0.0"
          inputClassName="text-sm"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return checkPerpsPriceIsValid(
              values.value,
              receiveToken.sizeDecimals,
              receiveToken.chain === TokenChain.HyperPerps,
            );
          }}
        />
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.scale.endInUSD"
          onChange={(value) => {
            form.setValue('hyperliquid.scale.endInUSD', value);
          }}
          title="End (USD)"
          placeholder="0.0"
          inputClassName="text-sm"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return checkPerpsPriceIsValid(
              values.value,
              receiveToken.sizeDecimals,
              receiveToken.chain === TokenChain.HyperPerps,
            );
          }}
        />
      </div>
      <div className="flex items-center gap-3">
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.scale.totalOrders"
          onChange={(value) => {
            form.setValue('hyperliquid.scale.totalOrders', value);
          }}
          title="Total Orders"
          placeholder="0.0"
          inputClassName="text-sm"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return Number(values.value) > 0 && Number(values.value) <= 100;
          }}
        />
        <AmountInput
          size="sm"
          form={form}
          name="hyperliquid.scale.sizeSkew"
          onChange={(value) => {
            form.setValue('hyperliquid.scale.sizeSkew', value);
          }}
          title="Size Skew"
          placeholder="0.0"
          inputClassName="text-sm"
          isAllowed={(values) => {
            if (values.value === '' || values.value === undefined) {
              return true;
            }
            return (
              Number(values.value) >= 0 &&
              Number(values.value) <= 100 &&
              (BigNumber(values.value).decimalPlaces() ?? 0) <= 2
            );
          }}
        />
      </div>
    </div>
  );
};

export default HyperScale;
