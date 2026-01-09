import React, { FC } from 'react';
import { PoolData, TokenMetadata } from '@/api/spotDetail';
import Image from 'next/image';
import Favicon from '@/public/favicon.webp';
import PoolTokenCard from '@/components/PoolTokenCard';

const TokenInfo: FC<{
  tokenData: TokenMetadata | undefined;
  poolData: PoolData;
  showAddToWatchlist?: boolean;
}> = ({ tokenData, poolData, showAddToWatchlist = true }) => {
  return (
    <div className="flex items-center gap-2">
      {poolData.isDefault ? (
        <div className="flex items-center gap-2">
          <Image
            src={Favicon}
            alt="Superstack"
            width={36}
            height={36}
            className="ml-6 flex-[0_0_36px] rounded-full"
          />
          <div className="flex flex-col gap-0.5 pl-1">
            <span className="text-[15px] text-slate-50">Superstack</span>
            <span className="text-xs text-slate-500 capitalize">
              Best trade execution
            </span>
          </div>
        </div>
      ) : (
        <PoolTokenCard
          showAddToWatchlist={showAddToWatchlist}
          tokenMint={tokenData?.tokenMint ?? ''}
          imageUrl={tokenData?.imageUrl ?? ''}
          name={tokenData?.name ?? ''}
          symbol={tokenData?.symbol ?? ''}
          poolAddress={poolData?.address}
          chain={tokenData?.chain ?? ''}
        />
      )}
    </div>
  );
};

export default TokenInfo;
