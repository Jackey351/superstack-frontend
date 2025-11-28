import CopyIcon from '@/components/CopyIcon';
import Tooltip from '@/components/Tooltip';
import React, { FC } from 'react';

const Name: FC<{ name: string; ticker: string; coinMint: string }> = ({
  name,
  ticker,
  coinMint,
}) => {
  return (
    <div className="flex items-center gap-2">
      <span className="overflow-hidden text-[15px] text-ellipsis whitespace-nowrap">
        {ticker}
      </span>
      <Tooltip
        trigger={
          <span className="overflow-hidden text-[15px] text-ellipsis whitespace-nowrap text-slate-500">
            {name}
          </span>
        }
      >
        {name}
      </Tooltip>
      <CopyIcon value={coinMint} className="flex-[0_0_16px] text-slate-500" />
    </div>
  );
};

export default Name;
