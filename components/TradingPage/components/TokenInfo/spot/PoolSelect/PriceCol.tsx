import DisplayNumber from '@/components/DisplayNumber';
import React, { FC } from 'react';

const PriceCol: FC<{
  priceUsd: number;
  priceChange24h: number;
}> = ({ priceUsd, priceChange24h }) => {
  return (
    <div className="flex flex-col items-end gap-1 font-mono text-sm">
      <DisplayNumber
        prefix="$"
        noAbbreviationBelow={1000000000000000000}
        amount={priceUsd}
        className="text-right text-sm"
      />
      <div className="flex items-center gap-1">
        <DisplayNumber
          suffix="%"
          amount={priceChange24h}
          className="text-right text-xs"
          colored
        />
      </div>
    </div>
  );
};

export default PriceCol;
