import React, { FC } from 'react';
import Transfer from './Transfer';

const Swap: FC = () => {
  return (
    <div className="relative flex h-full flex-1 flex-col gap-0 overflow-hidden">
      <div className="flex w-full flex-1 flex-col gap-4 px-4 pt-9 pb-5.25">
        <Transfer />
      </div>
    </div>
  );
};

export default Swap;
