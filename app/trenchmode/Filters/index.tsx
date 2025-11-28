import React from 'react';
import QuickBuy from '@/components/QuickBuy';
import ChainSelect from './ChainSelect';
import DexSelect from './DexSelect';
import WrenchIcon from '@/public/wrench.svg';

const Filters = () => {
  return (
    <div className="flex flex-[0_0_48px] items-center gap-2 px-2 md:px-4">
      <h3 className="flex items-center gap-2 px-2 text-xl">
        <WrenchIcon className="mb-0.5 size-4.5" />
        Trench Mode
      </h3>
      <div className="ml-auto flex items-center justify-end gap-3">
        <ChainSelect />
        <DexSelect />
        <QuickBuy type="buy" className="hidden md:flex" />
        {/* <QuickBuy type="sell" className="hidden md:flex" /> */}
      </div>
    </div>
  );
};

export default Filters;
