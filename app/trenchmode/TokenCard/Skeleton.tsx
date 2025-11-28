import React from 'react';

const Skeleton = () => {
  return (
    <div className="flex h-22.5 w-full items-center gap-2 px-4 opacity-15">
      <div className="animate-shimmer size-16 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex w-full gap-2">
          <div className="flex grow-[2] flex-col gap-1">
            <div className="animate-shimmer h-4 w-full rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
            <div className="animate-shimmer h-3 w-14 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
          </div>
          <div className="flex grow-[1] justify-end gap-1">
            <div className="animate-shimmer size-5 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
            <div className="animate-shimmer size-5 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1">
            <div className="animate-shimmer size-3.5 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
            <div className="animate-shimmer size-3.5 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
          </div>
          <div className="animate-shimmer h-3 w-14 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%]" />
        </div>
      </div>
    </div>
  );
};

export default Skeleton;
