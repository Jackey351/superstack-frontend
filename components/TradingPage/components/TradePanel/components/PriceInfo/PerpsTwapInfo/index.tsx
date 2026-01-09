import React, { FC } from 'react';
import { Frequency } from './Frequency';
import { MarginRequired } from './MarginRequired';
import CrossMarginInfo from '../CrossMarginInfo';

const PerpsTwapInfo: FC = () => {
  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <CrossMarginInfo />
      <MarginRequired />
      <Frequency />
    </div>
  );
};

export default PerpsTwapInfo;
