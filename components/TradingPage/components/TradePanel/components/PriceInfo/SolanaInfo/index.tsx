import React from 'react';
import MaxSlippage from '../PerpsPriceInfo/MaxSlippage';
import Receiving from './Receiving';
import PiorityFee from './PiorityFee';

const SolanaInfo = () => {
  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <Receiving />
      <MaxSlippage />
      <PiorityFee />
    </div>
  );
};

export default SolanaInfo;
