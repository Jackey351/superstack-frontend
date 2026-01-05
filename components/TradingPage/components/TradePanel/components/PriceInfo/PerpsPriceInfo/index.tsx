import React, { FC } from 'react';
import LiquidationPrice from './LiquidationPrice';
import MaxSlippage from './MaxSlippage';
import { MarginRequired } from '../PerpsTwapInfo/MarginRequired';
import CrossMarginInfo from '../CrossMarginInfo';

const PerpsPriceInfo: FC = () => {
  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <MarginRequired />
      <CrossMarginInfo />
      <LiquidationPrice />
      <MaxSlippage />
    </div>
  );
};

export default PerpsPriceInfo;
