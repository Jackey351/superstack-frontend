import React from 'react';
import MaxSlippage from '../PerpsPriceInfo/MaxSlippage';
import Receiving from '../SolanaInfo/Receiving';
import CrossMarginInfo from '../CrossMarginInfo';

const HyperCoreInfo = () => {
  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <MaxSlippage />
      <CrossMarginInfo />
      <Receiving />
      <MaxSlippage />
    </div>
  );
};

export default HyperCoreInfo;
