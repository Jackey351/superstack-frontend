import React, { FC } from 'react';
import Image from 'next/image';
import Favicon from '@/public/favicon.webp';
import TokenCard from './TokenCard';

const PerpsTokenCard: FC<{
  name?: string;
  displaySymbol?: string;
  maxLeverage?: number;
  selectable?: boolean;
  isSuperstack?: boolean;
  showMarketName?: boolean;
  onClick?: () => void;
  classname?: string;
}> = ({
  name,
  displaySymbol,
  maxLeverage,
  selectable = false,
  isSuperstack = false,
  showMarketName = false,
  onClick,
  classname,
}) => {
  const superStackCard = (
    <div className="flex items-center gap-2">
      <Image
        src={Favicon}
        alt="Superstack"
        width={36}
        height={36}
        className="ml-6 flex-[0_0_36px] rounded-full"
      />
      <div className="flex flex-col gap-0 pl-1">
        <div className="flex items-center space-x-2">
          <span className="text-[15px] text-slate-50">Superstack</span>
        </div>
        <div className="flex items-center gap-2">
          {isSuperstack && (
            <span className="text-xs text-slate-500">Best trade execution</span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`flex items-center gap-2 ${onClick ? 'cursor-pointer' : ''} ${classname}`}
      onClick={onClick}
    >
      {isSuperstack && selectable ? (
        superStackCard
      ) : (
        <TokenCard
          name={name}
          displaySymbol={displaySymbol}
          maxLeverage={maxLeverage}
          showMarketName={showMarketName}
        />
      )}
    </div>
  );
};

export default PerpsTokenCard;
