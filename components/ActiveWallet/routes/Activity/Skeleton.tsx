import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import DepositButton from '../../components/DepositButton';
import React, { FC } from 'react';
import { useActiveWallet } from '@/context/wallet';

const Skeleton: FC<{ isEmpty: boolean; loading?: boolean }> = ({
  isEmpty,
  loading,
}) => {
  const { wallet } = useActiveWallet();
  return (
    <div className="relative flex flex-1 flex-col gap-4 px-3">
      {loading &&
        Array.from({ length: 10 }).map((_item, index) => (
          <div
            className="flex h-12 items-center justify-between gap-[30%]"
            key={index}
          >
            <MarketSkeleton
              className="gap-4"
              rightContainerClassName="gap-2"
              loading={loading}
            />
            <DefaultSkeleton className="h-5 w-20" loading={loading} />
          </div>
        ))}
      {isEmpty && !loading && (
        <div className="absolute top-0 right-0 left-0 h-30" />
      )}
      {!loading && isEmpty && (
        <div className="absolute top-13 right-0 left-0 flex flex-col items-center justify-center gap-1">
          <div className="text-base">Crickets...</div>
          <div className="mb-2 text-sm text-slate-500">
            You don&apos;t have activity here yet
          </div>
          {wallet?.isHyperliquidMainEthereumAddress && <DepositButton />}
        </div>
      )}
    </div>
  );
};

export default Skeleton;
